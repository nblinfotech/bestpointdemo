import { en } from "@/lib/i18n/en";
import { ar } from "@/lib/i18n/ar";
import { site } from "@/config/site";
import { categories, products } from "@/data/products";
import { faqs, services } from "@/data/services";
import { exportMarkets } from "@/data/company";
import { seoDescriptions } from "@/data/seo";
import { hiddenCategories, primaryImage } from "@/data/catalog";
import type { Category, CategoryKey, Product, ProductImage, RenderKind, Spec, SpecKey } from "@/data/types";
import type { AdminCategory, AdminData, AdminProduct, AdminSlide, StoreSettings } from "@/lib/admin/storage";
import { upgradeImages } from "./images";
import { setRaw } from "./store";
import { heroSlides, defaultSlideLinks } from "./slides";
import { applyTexts, textRows, type TextTrees } from "./texts";

/**
 * Puts the admin panel's saved content into the site.
 *
 * The pages, layout and components read their content from shared modules:
 * the dictionaries (en, ar), the store details (site), the catalogue
 * (products, categories) and the services and company lists. This writes the
 * saved content into those same objects, in place, so every page and
 * component shows it without each one having to load it.
 *
 * It runs on the server before each page renders (src/lib/server/site-content.ts)
 * and in the browser, with the same content, before the page hydrates
 * (LocaleProvider). Each time it starts from a copy of the original content,
 * so a text the admin clears goes back to the original.
 */

/** What visitors may see of the saved content: no enquiries, activity log or private notes. */
export type PublicContent = { data: Partial<AdminData>; rev: number; updatedAt: number };

const clone = <T>(v: T): T => structuredClone(v);

// Taken when this module loads, before anything has been changed.
const original = {
  en: clone(en),
  ar: clone(ar),
  site: clone(site),
  products: clone(products),
  categories: clone(categories),
  services: clone(services),
  faqs: clone(faqs),
  exportMarkets: clone(exportMarkets),
  seo: clone(seoDescriptions),
  heroSlides: clone(heroSlides),
};

/** The original content, for the admin panel (its defaults and "reset" values). */
export const originalContent = original;

/** The original wording, as rows for the "Website text" editor. */
export const originalTextRows = () =>
  textRows({ en: original.en, ar: original.ar, data: { services: original.services, faqs: original.faqs, exportMarkets: original.exportMarkets, seo: original.seo } });

type Obj = Record<string, unknown>;

/** Makes `target` equal to `source`, keeping the identity of `target` and of its nested objects. */
function refill(target: unknown, source: unknown) {
  if (Array.isArray(target) && Array.isArray(source)) {
    target.splice(0, target.length, ...clone(source));
    return;
  }
  const t = target as Obj;
  const s = source as Obj;
  for (const k of Object.keys(t)) if (!(k in s)) delete t[k];
  for (const [k, v] of Object.entries(s)) {
    const cur = t[k];
    if (v && typeof v === "object" && cur && typeof cur === "object" && Array.isArray(v) === Array.isArray(cur)) refill(cur, v);
    else t[k] = clone(v);
  }
}

let applied: string | null = null;

/** Writes the saved content into the site. Cheap to call again with the same content. */
export function applyContent(content: PublicContent | null) {
  const key = content ? `${content.rev}:${content.updatedAt}` : "none";
  if (key === applied) return;
  applied = key;

  refill(en, original.en);
  refill(ar, original.ar);
  refill(site, original.site);
  refill(products, original.products);
  refill(categories, original.categories);
  refill(services, original.services);
  refill(faqs, original.faqs);
  refill(exportMarkets, original.exportMarkets);
  refill(seoDescriptions, original.seo);
  refill(heroSlides, original.heroSlides);
  hiddenCategories.splice(0);

  const d = content?.data ?? null;
  setRaw(d ? JSON.stringify(d) : null);
  if (!d) return;

  // Each part is applied on its own, so one damaged part cannot hide the rest.
  const steps: [string, () => void][] = [
    ["store details", () => d.settings && applySettings(d.settings)],
    ["categories", () => Array.isArray(d.categories) && applyCategories(d.categories)],
    ["products", () => Array.isArray(d.products) && applyProducts(d.products)],
    ["slides", () => Array.isArray(d.slides) && applySlides(d.slides)],
    ["texts", () => applyTexts(liveTrees(), d.texts)],
  ];
  for (const [name, run] of steps) {
    try {
      run();
    } catch (e) {
      console.error(`[content] could not apply ${name}`, e);
    }
  }
}

const liveTrees = (): TextTrees => ({ en, ar, data: { services, faqs, exportMarkets, seo: seoDescriptions } });

/* ── Store details ─────────────────────────────────────── */

const telHref = (display: string) => `tel:${display.replace(/[^\d+]/g, "")}`;
/** wa.me wants the number with the country code and no "+" or leading zeros. */
const waNumber = (display: string) => display.replace(/\D/g, "").replace(/^00/, "");
const filled = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

function applySettings(s: Partial<StoreSettings>) {
  const w = site as unknown as {
    name: string;
    nameAr: string;
    email: string;
    phone: { display: string; href: string };
    mobile: { display: string; href: string };
    whatsapp: { number: string; display: string };
    pcWhatsapp: { number: string; display: string };
    social: { instagram: string; facebook: string };
    hours: { en: string; ar: string };
    address: Record<string, string>;
    maps: { directions: string; search: string; embed: string };
  };
  if (filled(s.storeName?.en)) w.name = s.storeName.en;
  if (filled(s.storeName?.ar)) w.nameAr = s.storeName.ar;
  if (filled(s.email)) w.email = s.email.trim();
  if (filled(s.phone)) w.phone = { display: s.phone.trim(), href: telHref(s.phone) };
  if (filled(s.mobile)) w.mobile = { display: s.mobile.trim(), href: telHref(s.mobile) };
  if (filled(s.whatsapp) && waNumber(s.whatsapp)) w.whatsapp = { display: s.whatsapp.trim(), number: waNumber(s.whatsapp) };
  if (filled(s.pcWhatsapp) && waNumber(s.pcWhatsapp)) w.pcWhatsapp = { display: s.pcWhatsapp.trim(), number: waNumber(s.pcWhatsapp) };
  if (typeof s.instagram === "string") w.social.instagram = s.instagram.trim();
  if (typeof s.facebook === "string") w.social.facebook = s.facebook.trim();
  if (s.hours) w.hours = { en: s.hours.en ?? "", ar: s.hours.ar ?? "" };

  let moved = false;
  const parts = s.addressParts;
  if (parts) {
    for (const k of ["building", "landmark", "street", "area", "city"] as const) {
      const v = parts[k];
      if (!v) continue;
      if (filled(v.en) && v.en !== w.address[k]) {
        w.address[k] = v.en.trim();
        moved = true;
      }
      if (filled(v.ar)) w.address[`${k}Ar`] = v.ar.trim();
    }
  }
  if (filled(s.mapsLink)) {
    w.maps.directions = s.mapsLink.trim();
    w.maps.search = s.mapsLink.trim();
  }
  if (moved) {
    const a = w.address;
    const q = encodeURIComponent([w.name, a.building, a.street, a.area, a.city].filter(Boolean).join(", "));
    if (!filled(s.mapsLink)) {
      w.maps.directions = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
      w.maps.search = `https://www.google.com/maps/search/?api=1&query=${q}`;
    }
    w.maps.embed = `https://maps.google.com/maps?q=${q}&z=17&output=embed`;
  }
}

/* ── Categories ────────────────────────────────────────── */

function applyCategories(list: AdminCategory[]) {
  const byKey = new Map(original.categories.map((c) => [c.key as string, c]));
  const out: Category[] = [];
  for (const a of list) {
    const base = byKey.get(a.key);
    if (!base) continue;
    const name = { en: a.name?.en?.trim() || base.name.en, ar: a.name?.ar?.trim() || base.name.ar };
    const cat = { ...clone(base), name, blurb: { en: a.blurb?.en?.trim() || base.blurb.en, ar: a.blurb?.ar?.trim() || base.blurb.ar }, cover: a.cover || base.cover };
    if (a.visible === false) hiddenCategories.push(cat);
    else out.push(cat);
    // The department page heading follows the name.
    const page = (en.categories as Record<string, { title: string }>)[a.key];
    const pageAr = (ar.categories as Record<string, { title: string }>)[a.key];
    if (page) page.title = name.en;
    if (pageAr) pageAr.title = name.ar;
  }
  // Departments the admin has not listed (added in a later version of the site) stay.
  for (const c of original.categories) if (!list.some((a) => a.key === c.key)) out.push(clone(c));
  categories.splice(0, categories.length, ...out);
}

/* ── Products ──────────────────────────────────────────── */

const renderFor: Record<CategoryKey, RenderKind> = {
  laptops: "laptop",
  printers: "printer-laser",
  gaming: "gaming-pc",
  drones: "drone",
  cameras: "camera-body",
  servers: "server-tower",
  pos: "pos-terminal",
  network: "router",
};
const categoryKeys = new Set(Object.keys(renderFor));
const specKeys = new Set(Object.keys(original.en.specs));

function applyProducts(list: AdminProduct[]) {
  const byslug = new Map(original.products.map((p) => [p.slug, p]));
  const out: Product[] = [];
  const total = list.length;
  list.forEach((a, i) => {
    if (!a || typeof a.slug !== "string" || a.visible === false) return;
    out.push(toProduct(a, byslug.get(a.slug), total - i));
  });
  products.splice(0, products.length, ...out);
}

function toProduct(a: AdminProduct, base: Product | undefined, rank: number): Product {
  const category = (categoryKeys.has(a.category) ? a.category : base?.category ?? "laptops") as CategoryKey;
  const name = { en: a.name?.en?.trim() || base?.name.en || a.slug, ar: a.name?.ar?.trim() || a.name?.en?.trim() || base?.name.ar || "" };
  const brand = a.brand?.trim() || base?.brand || "";
  const pair = (v: { en: string; ar: string } | undefined, fallback: { en: string; ar: string } | undefined) => ({
    en: v?.en?.trim() || fallback?.en || "",
    ar: v?.ar?.trim() || v?.en?.trim() || fallback?.ar || "",
  });

  // Photos: the admin's, unless they are just the catalogue's own default picture.
  const images = upgradeImages(a.slug, Array.isArray(a.images) ? a.images.filter(Boolean) : []);
  const defaultSrc = base ? primaryImage(base).src : null;
  const own = images.length > 0 && !(base && images.length === 1 && images[0] === defaultSrc);
  const alt = { en: `${brand} ${name.en}`.trim(), ar: `${brand} ${name.ar}`.trim() };
  let photos: ProductImage[] | undefined = base?.photos;
  if (own) photos = images.map((src) => ({ src, alt, width: 1000, height: 1000 }));
  else if (!base) {
    // A new product without a photo shows its department's picture.
    const cover = original.categories.find((c) => c.key === category)?.cover;
    photos = cover ? [{ src: cover, alt, width: 1000, height: 1000 }] : undefined;
  }

  const specs: Spec[] = Array.isArray(a.specs)
    ? a.specs
        .filter((s) => s && specKeys.has(s.key) && s.value?.en?.trim())
        .map((s) => ({ key: s.key as SpecKey, value: s.value.ar?.trim() && s.value.ar.trim() !== s.value.en.trim() ? { en: s.value.en.trim(), ar: s.value.ar.trim() } : s.value.en.trim() }))
    : base?.specs ?? [];
  const present = new Set(specs.map((s) => s.key));
  const keySpecs = (base?.keySpecs ?? []).filter((k) => present.has(k));

  const highlights = a.highlights && Array.isArray(a.highlights.en)
    ? {
        en: a.highlights.en.map((x) => x.trim()).filter(Boolean),
        ar: a.highlights.en.map((x, i) => (a.highlights?.ar?.[i] ?? "").trim() || x.trim()).filter(Boolean),
      }
    : base?.highlights ?? { en: [], ar: [] };

  return {
    slug: a.slug,
    name,
    brand,
    model: a.model?.trim() || base?.model || "",
    category,
    tagline: pair(a.tagline, base?.tagline),
    description: pair(a.description, base?.description),
    highlights,
    specs,
    keySpecs: keySpecs.length ? keySpecs : specs.slice(0, 3).map((s) => s.key),
    render: base?.render ?? { kind: renderFor[category], finish: "black", accent: "#2440f0" },
    photos,
    featured: Boolean(a.featured),
    verified: base?.verified ?? false,
    price: typeof a.price === "number" && a.price > 0 ? a.price : null,
    offer: typeof a.price === "number" && a.price > 0 && a.discount > 0 ? a.discount : undefined,
    // The admin's list is newest first.
    addedOrder: rank,
  };
}

/* ── Homepage slides ───────────────────────────────────── */

function applySlides(list: AdminSlide[]) {
  const shown = list.filter((s) => s && s.visible !== false && s.title);
  if (!shown.length) return; // the carousel needs at least one slide
  const pick = (v: { en: string; ar: string } | undefined, lang: "en" | "ar") => (lang === "ar" ? v?.ar?.trim() || v?.en || "" : v?.en ?? "");
  const slidesFor = (lang: "en" | "ar") =>
    shown.map((s) => ({ eyebrow: pick(s.eyebrow, lang), title: pick(s.title, lang), text: pick(s.text, lang), cta: pick(s.cta, lang) }));
  en.home.slides.splice(0, en.home.slides.length, ...slidesFor("en"));
  ar.home.slides.splice(0, ar.home.slides.length, ...slidesFor("ar"));
  heroSlides.splice(
    0,
    heroSlides.length,
    ...shown.map((s, i) => {
      const n = /^s(\d+)$/.exec(s.id);
      const look = n ? (Number(n[1]) - 1) % defaultSlideLinks.length : i % defaultSlideLinks.length;
      return { look, href: s.link?.trim() || defaultSlideLinks[look] };
    }),
  );
}
