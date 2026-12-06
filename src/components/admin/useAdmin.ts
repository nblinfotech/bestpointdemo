"use client";

import { useCallback, useSyncExternalStore } from "react";
import { categories, products } from "@/data/products";
import { primaryImage } from "@/data/catalog";
import { upgradeImages } from "@/lib/admin/live";
import { site } from "@/config/site";
import { en } from "@/lib/i18n/en";
import { ar } from "@/lib/i18n/ar";
import { defaultAds } from "@/data/ads";
import { defaultBrands, defaultBrandsSection } from "@/data/brands";
import { readRaw, subscribeRaw, writeRaw, type Activity, type AdminData, type AdminProduct, type Enquiry } from "@/lib/admin/storage";

const DAY = 86_400_000;

/** Example enquiries so the inbox shows how it works (not real customers). */
function sampleEnquiries(now: number): Enquiry[] {
  const rows: [string, string, string, string, Enquiry["source"], number, Enquiry["status"]][] = [
    ["Ahmed K.", "+971 50 123 4567", "Gaming PC build", "Budget around AED 6,000 for a gaming PC. Can you build it this week?", "PC build", 0.08, "new"],
    ["Priya S.", "+971 55 987 1122", "Dell Inspiron 15", "Is this available in silver? Need it for my daughter's university.", "WhatsApp", 0.3, "new"],
    ["Omar Trading", "+971 4 555 0199", "POS system for a shop", "Need 2 POS terminals with receipt printers for a grocery in Karama.", "Cart", 1.2, "replied"],
    ["Fatima A.", "+971 52 333 8080", "DJI Mini 4 Pro", "Do you have the Fly More combo?", "WhatsApp", 2.1, "replied"],
    ["John M.", "+971 56 222 4141", "CCTV for a villa", "Looking for 6 outdoor cameras with installation in Mirdif.", "Call", 3.4, "done"],
    ["Sara Office Supplies", "+971 4 266 7788", "Printers", "Quote for 3 laser printers for our office.", "Cart", 5.6, "done"],
  ];
  return rows.map(([name, phone, topic, message, source, daysAgo, status], i) => ({
    id: `e${i + 1}`,
    name,
    phone,
    topic,
    message,
    source,
    at: now - daysAgo * DAY,
    status,
    note: "",
  }));
}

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
    },
    enquiries: sampleEnquiries(now),
    activity: [{ id: "a0", text: "Admin panel set up with the website's current content", at: now }],
    wishlist: [],
  };
}

// One cached snapshot per stored string, so useSyncExternalStore stays stable.
let cacheRaw: string | null | undefined;
let cacheData: AdminData | null = null;
function snapshot(): AdminData {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem("bp-admin-v1");
  } catch {
    /* storage blocked: work in memory */
  }
  if (raw !== cacheRaw || !cacheData) {
    cacheRaw = raw;
    const stored = raw ? readRaw() : null;
    const base = seed();
    cacheData = stored ? migrate({ ...base, ...stored } as AdminData) : memory ?? base;
  }
  return cacheData;
}
let memory: AdminData | null = null;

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
let serverSnap: AdminData | null = null;
const serverSnapshot = () => (serverSnap ??= seed());

export type Saver = (fn: (d: AdminData) => AdminData, log?: string) => boolean;

export function useAdmin() {
  const data = useSyncExternalStore(subscribeRaw, snapshot, serverSnapshot);
  const save = useCallback<Saver>((fn, log) => {
    const current = snapshot();
    let next = fn(current);
    if (log) {
      const entry: Activity = { id: `a${Date.now()}`, text: log, at: Date.now() };
      next = { ...next, activity: [entry, ...next.activity].slice(0, 40) };
    }
    memory = next;
    const ok = writeRaw(next);
    if (!ok) {
      // Kept in memory for this visit; force a re-read.
      cacheRaw = undefined;
      cacheData = next;
      window.dispatchEvent(new Event("bp-admin-change"));
    }
    return ok;
  }, []);
  const reset = useCallback(() => {
    try {
      localStorage.removeItem("bp-admin-v1");
    } catch {
      /* ignore */
    }
    memory = null;
    cacheRaw = undefined;
    window.dispatchEvent(new Event("bp-admin-change"));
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
