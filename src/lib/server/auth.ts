import { createHmac, pbkdf2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { RowDataPacket } from "mysql2/promise";
import type { NextRequest } from "next/server";
import { passwordProblems } from "@/lib/admin/password";
import { db, ServerMisconfigured } from "./db";

/**
 * Admin sign-in, checked on the server.
 *
 * The login lives in MySQL as a salted PBKDF2 hash. A signed, HTTP-only
 * cookie marks a signed-in browser; changing the password ends every other
 * session, because the cookie carries the time the password was last set.
 */

const derive = promisify(pbkdf2);
const ROUNDS = 150_000;
const KEY = "auth";
export const COOKIE = "bp_admin";
const SESSION_HOURS = 12;

export const DEFAULT_USER = "admin";
/** First-time password, until the admin sets their own. Set ADMIN_INITIAL_PASSWORD on the server. */
const initialPassword = () => process.env.ADMIN_INITIAL_PASSWORD?.trim().replace(/^["']|["']$/g, "") || "Bestpoint@2026";

type AuthRecord = { user: string; salt: string; hash: string; changedAt: number };

/**
 * Forgotten password: setting ADMIN_RESET_PASSWORD=true on the server and
 * restarting clears the saved login once per app start, so the first-time
 * password (ADMIN_INITIAL_PASSWORD) works again. Remove the setting straight
 * after signing in, or every restart clears the password again.
 */
let resetDone = false;
async function resetIfAsked() {
  if (resetDone || process.env.ADMIN_RESET_PASSWORD?.trim().toLowerCase() !== "true") return;
  resetDone = true;
  const pool = await db();
  await pool.query("DELETE FROM bp_kv WHERE k = ?", [KEY]);
  console.warn("[auth] ADMIN_RESET_PASSWORD is set: the saved admin password was cleared. Remove the setting after signing in.");
}

async function readRecord(): Promise<AuthRecord | null> {
  await resetIfAsked();
  const pool = await db();
  const [rows] = await pool.query<RowDataPacket[]>("SELECT v FROM bp_kv WHERE k = ?", [KEY]);
  if (!rows.length) return null;
  try {
    return JSON.parse(rows[0].v) as AuthRecord;
  } catch {
    return null;
  }
}

const hashOf = async (password: string, salt: string) => (await derive(password, Buffer.from(salt, "hex"), ROUNDS, 32, "sha256")).toString("hex");

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function check(rec: AuthRecord | null, user: string, password: string) {
  const u = user.trim().toLowerCase();
  if (!rec) return u === DEFAULT_USER && same(password, initialPassword());
  if (u !== rec.user.toLowerCase()) return false;
  return same(await hashOf(password, rec.salt), rec.hash);
}

export type AuthStatus = { user: string; defaultPassword: boolean; changedAt: number | null };
const statusOf = (rec: AuthRecord | null): AuthStatus => ({ user: rec?.user ?? DEFAULT_USER, defaultPassword: !rec, changedAt: rec?.changedAt ?? null });

/* ── Session cookie ───────────────────────────────────── */

function secret() {
  const s = process.env.SESSION_SECRET?.trim();
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV !== "production") return "dev-only-secret-change-me-dev-only-secret";
  throw new ServerMisconfigured("SESSION_SECRET is missing or shorter than 32 characters. Set a longer one in the server's environment and restart the app.");
}

const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

function makeToken(rec: AuthRecord | null) {
  const body = Buffer.from(JSON.stringify({ u: rec?.user ?? DEFAULT_USER, v: rec?.changedAt ?? 0, exp: Date.now() + SESSION_HOURS * 3_600_000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_HOURS * 3600,
};

/** The signed-in admin for this request, or null. */
export async function sessionFrom(req: NextRequest): Promise<AuthStatus | null> {
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !same(sign(body), sig)) return null;
  let p: { u: string; v: number; exp: number };
  try {
    p = JSON.parse(Buffer.from(body, "base64url").toString());
  } catch {
    return null;
  }
  if (p.exp < Date.now()) return null;
  const rec = await readRecord();
  if ((rec?.changedAt ?? 0) !== p.v) return null; // password changed since
  return statusOf(rec);
}

/* ── Sign-in with a short pause after repeated mistakes ─ */

const tries = new Map<string, { fails: number; until: number }>();
export const clientIp = (req: NextRequest) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";

export type SignInResult = { ok: true; token: string; status: AuthStatus } | { ok: false; reason: "wrong"; triesLeft: number } | { ok: false; reason: "locked"; seconds: number };

export async function signIn(ip: string, user: string, password: string): Promise<SignInResult> {
  const now = Date.now();
  const t = tries.get(ip) ?? { fails: 0, until: 0 };
  if (t.until > now) return { ok: false, reason: "locked", seconds: Math.ceil((t.until - now) / 1000) };
  const rec = await readRecord();
  if (await check(rec, user, password)) {
    tries.delete(ip);
    return { ok: true, token: makeToken(rec), status: statusOf(rec) };
  }
  const fails = t.fails + 1;
  if (fails >= 5) {
    tries.set(ip, { fails: 0, until: now + 60_000 });
    return { ok: false, reason: "locked", seconds: 60 };
  }
  tries.set(ip, { fails, until: 0 });
  return { ok: false, reason: "wrong", triesLeft: 5 - fails };
}

export async function changePassword(currentPassword: string, newUser: string, newPassword: string): Promise<{ ok: true; token: string; status: AuthStatus } | { ok: false; error: string }> {
  const rec = await readRecord();
  if (!(await check(rec, rec?.user ?? DEFAULT_USER, currentPassword))) return { ok: false, error: "Your current password is not right." };
  const user = newUser.trim();
  if (!/^[A-Za-z0-9._-]{3,32}$/.test(user)) return { ok: false, error: "The username can use letters, numbers, dots, dashes and underscores (3 to 32 characters)." };
  const problems = passwordProblems(newPassword, user);
  if (problems.length) return { ok: false, error: `The new password needs: ${problems[0].toLowerCase()}.` };
  if (newPassword === currentPassword) return { ok: false, error: "Choose a password different from the current one." };
  const salt = randomBytes(16).toString("hex");
  const next: AuthRecord = { user, salt, hash: await hashOf(newPassword, salt), changedAt: Date.now() };
  const pool = await db();
  await pool.query("INSERT INTO bp_kv (k, v, rev, updated_at) VALUES (?, ?, 1, ?) ON DUPLICATE KEY UPDATE v = VALUES(v), rev = rev + 1, updated_at = VALUES(updated_at)", [KEY, JSON.stringify(next), next.changedAt]);
  return { ok: true, token: makeToken(next), status: statusOf(next) };
}
