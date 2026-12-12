import { createHash } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { AdminData } from "@/lib/admin/storage";
import { db } from "./db";

/**
 * The site content the admin panel edits, kept as one JSON document in
 * MySQL. Photos uploaded in the panel arrive as data: URLs; they are moved
 * into their own table here and replaced with short /media/... links.
 */

const KEY = "content";

export type Stored = { data: AdminData; rev: number; updatedAt: number };

export async function readContent(): Promise<Stored | null> {
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT v, rev, updated_at FROM bp_kv WHERE k = ?", [KEY]);
  if (!rows.length) return null;
  try {
    return { data: JSON.parse(rows[0].v) as AdminData, rev: Number(rows[0].rev), updatedAt: Number(rows[0].updated_at) };
  } catch {
    return null;
  }
}

/** What visitors may see: no customer enquiries, activity log or private notes, and nothing the admin has hidden. */
export function publicView(data: AdminData) {
  const { enquiries, activity, wishlist, ...rest } = data;
  void enquiries;
  void activity;
  void wishlist;
  return {
    ...rest,
    products: Array.isArray(rest.products) ? rest.products.filter((p) => p && p.visible !== false) : rest.products,
    slides: Array.isArray(rest.slides) ? rest.slides.filter((s) => s && s.visible !== false) : rest.slides,
    ads: Array.isArray(rest.ads) ? rest.ads.filter((a) => a && a.active !== false) : rest.ads,
  };
}

export type SaveResult = { ok: true; rev: number; data: AdminData } | { ok: false; conflict: Stored | null };

/**
 * Saves the content if nobody else saved since `rev` (0 when the database
 * has no content yet). On a clash, returns what is stored now instead.
 */
export async function writeContent(input: AdminData, rev: number): Promise<SaveResult> {
  const data = await extractMedia(input);
  const json = JSON.stringify(data);
  const now = Date.now();
  const pool = await db();
  let res: ResultSetHeader;
  if (rev === 0) {
    [res] = await pool.query<ResultSetHeader>("INSERT IGNORE INTO bp_kv (k, v, rev, updated_at) VALUES (?, ?, 1, ?)", [KEY, json, now]);
  } else {
    [res] = await pool.query<ResultSetHeader>("UPDATE bp_kv SET v = ?, rev = rev + 1, updated_at = ? WHERE k = ? AND rev = ?", [json, now, KEY, rev]);
  }
  if (res.affectedRows === 0) return { ok: false, conflict: await readContent() };
  return { ok: true, rev: rev + 1, data };
}

export async function deleteContent() {
  const pool = await db();
  await pool.query("DELETE FROM bp_kv WHERE k = ?", [KEY]);
}

/* ── Photos ───────────────────────────────────────────── */

const MIME_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/avif": "avif",
};
export const EXT_MIME = Object.fromEntries(Object.entries(MIME_EXT).map(([m, e]) => [e, m]));

const DATA_URL = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/i;

async function storeImage(dataUrl: string): Promise<string | null> {
  const m = DATA_URL.exec(dataUrl);
  if (!m) return null;
  const mime = m[1].toLowerCase();
  const ext = MIME_EXT[mime];
  if (!ext) return null;
  const bytes = Buffer.from(m[2], "base64");
  if (!bytes.length || bytes.length > 12 * 1024 * 1024) return null;
  const id = createHash("sha256").update(bytes).digest("hex");
  const pool = await db();
  await pool.query("INSERT IGNORE INTO bp_media (id, mime, data, created_at) VALUES (?, ?, ?, ?)", [id, mime, bytes, Date.now()]);
  return `/media/${id}.${ext}`;
}

/** Walks the content and swaps every uploaded picture for a /media link. */
async function extractMedia<T>(value: T): Promise<T> {
  if (typeof value === "string") {
    if (!value.startsWith("data:image/")) return value;
    return ((await storeImage(value)) ?? value) as T;
  }
  if (Array.isArray(value)) {
    const out = [];
    for (const v of value) out.push(await extractMedia(v));
    return out as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = await extractMedia(v);
    return out as T;
  }
  return value;
}

export async function readImage(id: string) {
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT mime, data FROM bp_media WHERE id = ?", [id]);
  return rows.length ? { mime: String(rows[0].mime), data: rows[0].data as Buffer } : null;
}

/** A light check that a saved body really is the panel's content. */
export function looksLikeContent(d: unknown): d is AdminData {
  if (!d || typeof d !== "object") return false;
  const o = d as Record<string, unknown>;
  return (
    o.version === 1 &&
    ["products", "categories", "slides", "ads", "brands", "enquiries", "activity"].every((k) => Array.isArray(o[k])) &&
    typeof o.settings === "object" &&
    typeof o.announcement === "object"
  );
}
