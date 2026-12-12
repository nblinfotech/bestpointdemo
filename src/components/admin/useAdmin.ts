"use client";

import { useCallback, useSyncExternalStore } from "react";
import { primaryImage } from "@/data/catalog";
import { upgradeImages } from "@/lib/content/images";
import { originalContent } from "@/lib/content/apply";
import { defaultAds } from "@/data/ads";
import { defaultBrands, defaultBrandsSection } from "@/data/brands";
import { markSignedOut } from "@/lib/admin/auth";
import { type Activity, type AdminData, type AdminProduct } from "@/lib/admin/storage";

const DAY = 86_400_000;

/** The site's original address, in the parts the store details page edits. */
export function originalAddress() {
  const a = originalContent.site.address;
  return {
    building: { en: a.building, ar: a.buildingAr },
    landmark: { en: a.landmark, ar: a.landmarkAr },
    street: { en: a.street, ar: a.streetAr },
    area: { en: a.area, ar: a.areaAr },
    city: { en: a.city, ar: a.cityAr },
  };
}

// The original content, never the copy the public pages have changed.
const { products, categories, site, en, ar } = originalContent;

export function seed(): AdminData {
  const now = Date.now();
  return {
    version: 1,
    products: products.map((p) => ({
      slug: p.slug,
      name: { ...p.name },
      brand: p.brand,
      category: p.category,
      tagline: { ...p.tagline },
      description: { ...p.description },
      price: p.price,
      discount: p.offer ?? 0,
      images: p.photos?.length ? p.photos.map((ph) => ph.src) : [primaryImage(p).src],
      visible: true,
      featured: Boolean(p.featured),
      inStock: true,
      updatedAt: now - (60 - p.addedOrder) * DAY * 0.3,
    })),
    categories: categories.map((c) => ({ key: c.key, name: { ...c.name }, blurb: { ...c.blurb }, cover: c.cover, visible: true })),
    slides: en.home.slides.map((s, i) => ({
      id: `s${i + 1}`,
      eyebrow: { en: s.eyebrow, ar: ar.home.slides[i].eyebrow },
      title: { en: s.title, ar: ar.home.slides[i].title },
      text: { en: s.text, ar: ar.home.slides[i].text },
      cta: { en: s.cta, ar: ar.home.slides[i].cta },
      link: ["/assemble-your-pc", "/gaming", "/laptops", "/products"][i] ?? "/products",
      visible: true,
    })),
    brands: defaultBrands.map((b) => ({ ...b })),
    brandsSection: { ...defaultBrandsSection, title: { ...defaultBrandsSection.title }, text: { ...defaultBrandsSection.text } },
    announcement: {
      enabled: false,
      text: { en: "Back to school offers on laptops this week. Ask us on WhatsApp.", ar: "عروض العودة إلى المدارس على اللابتوب هذا الأسبوع. اسألنا عبر واتساب." },
      tone: "yellow",
      link: "/laptops",
    },
    ads: defaultAds.map((a) => ({ ...a })),
    settings: {
      storeName: { en: site.name, ar: site.nameAr },
      phone: site.phone.display,
      mobile: site.mobile.display,
      whatsapp: site.whatsapp.display,
      pcWhatsapp: site.pcWhatsapp.display,
      email: site.email,
      address: {
        en: `${site.address.building}, ${site.address.landmark}, ${site.address.street}, ${site.address.area}, ${site.address.city}`,
        ar: `${site.address.buildingAr}، ${site.address.landmarkAr}، ${site.address.streetAr}، ${site.address.areaAr}، ${site.address.cityAr}`,
      },
      hours: { en: "", ar: "" },
      instagram: site.social.instagram,
      facebook: site.social.facebook,
      addressParts: originalAddress(),
      mapsLink: "",
    },
    enquiries: [],
    activity: [{ id: "a0", text: "Admin panel set up with the website's current content", at: now }],
    wishlist: [],
    texts: {},
  };
}

/* ── Server-backed store ──────────────────────────────────
 * The panel loads the content from MySQL once after sign-in, edits it in
 * memory, and sends each change to the server in the background. Saves go
 * one at a time; changes made while a save is under way go in the next one.
 */

export type SyncState = "loading" | "ready" | "saving" | "error";

type State = { data: AdminData | null; rev: number; sync: SyncState; error: string };
let state: State = { data: null, rev: 0, sync: "loading", error: "" };
let dirty = false;
let inflight = false;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/** Brings data saved by an older version of the panel up to date. */
function migrate(d: AdminData): AdminData {
  type Old = AdminProduct & { image?: string; demo?: boolean };
  return {
    ...d,
    products: (d.products as Old[]).map(({ image, demo, ...p }) => {
      void demo;
      return { ...p, discount: p.discount ?? 0, images: upgradeImages(p.slug, p.images ?? (image ? [image] : [])) };
    }),
  };
}
const fromServer = (d: Partial<AdminData> | null) => {
  if (!d) return seed();
  const base = seed();
  // Settings and texts added in later versions are filled in from the defaults.
  return migrate({ ...base, ...d, settings: { ...base.settings, ...d.settings }, texts: d.texts ?? {} } as AdminData);
};

async function api(method: string, body?: unknown) {
  const res = await fetch("/api/admin/content", {
    method,
    cache: "no-store",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) markSignedOut();
  return { res, json: (await res.json().catch(() => ({}))) as { data?: AdminData | null; rev?: number; error?: string } };
}

const offline = "Could not reach the website. Check the internet connection.";

/** Loads the content for the panel. Call after signing in. */
export async function loadContent() {
  dirty = false;
  set({ sync: "loading", error: "" });
  try {
    const { res, json } = await api("GET");
    if (!res.ok) return set({ sync: "error", error: json.error ?? "The content could not be loaded." });
    set({ data: fromServer(json.data ?? null), rev: json.rev ?? 0, sync: "ready" });
  } catch {
    set({ sync: "error", error: offline });
  }
}

async function flush() {
  if (inflight || !dirty || !state.data) return;
  inflight = true;
  dirty = false;
  const sent = state.data;
  set({ sync: "saving", error: "" });
  try {
    const { res, json } = await api("PUT", { data: sent, rev: state.rev });
    if (res.ok) {
      // The server swaps uploaded photos for /media links; use its copy unless more edits came in.
      set({ rev: json.rev ?? state.rev, data: state.data === sent && json.data ? json.data : state.data, sync: dirty ? "saving" : "ready" });
    } else if (res.status === 409) {
      dirty = false;
      set({
        data: fromServer(json.data ?? null),
        rev: json.rev ?? 0,
        sync: "error",
        error: "Someone saved changes from another device or tab. The latest version is now shown. Please make your last change again.",
      });
    } else {
      dirty = true;
      set({ sync: "error", error: json.error ?? "Your last change was not saved." });
    }
  } catch {
    dirty = true;
    set({ sync: "error", error: offline });
  } finally {
    inflight = false;
  }
  if (dirty && state.sync !== "error") void flush();
}

/** Tries the failed save again. */
export const retrySave = () => void flush();

/** True while a change has not reached the server yet. */
export const unsaved = () => dirty || inflight;

let fallback: AdminData | null = null;
const fallbackData = () => (fallback ??= seed());

export function useAdminSync() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export type Saver = (fn: (d: AdminData) => AdminData, log?: string) => boolean;

export function useAdmin() {
  const data = useSyncExternalStore(subscribe, () => state.data ?? fallbackData(), fallbackData);
  const save = useCallback<Saver>((fn, log) => {
    if (!state.data) return false;
    let next = fn(state.data);
    if (log) {
      const entry: Activity = { id: `a${Date.now()}`, text: log, at: Date.now() };
      next = { ...next, activity: [entry, ...next.activity].slice(0, 40) };
    }
    dirty = true;
    set({ data: next });
    void flush();
    return true;
  }, []);
  /** Clears the saved content so the site shows its original content again. */
  const reset = useCallback(async () => {
    const { res, json } = await api("DELETE").catch(() => ({ res: null, json: { error: offline } }));
    if (!res?.ok) {
      set({ sync: "error", error: json.error ?? "The content was not reset." });
      return false;
    }
    dirty = false;
    set({ data: seed(), rev: 0, sync: "ready", error: "" });
    return true;
  }, []);
  return { data, save, reset };
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || `item-${Date.now()}`;

export function timeAgo(at: number, now = Date.now()) {
  const m = Math.round((now - at) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}
