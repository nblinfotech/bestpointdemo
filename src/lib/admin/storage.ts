/**
 * Admin content store (demo version).
 *
 * Everything the admin panel edits is saved in this browser's localStorage
 * under one key. The public site reads only small pieces of it (the
 * announcement bar), so this file stays light and imports no catalogue data.
 * When a real backend is connected, these read/write functions are the only
 * place that changes: swap localStorage for API calls.
 */

export type Bi = { en: string; ar: string };

export type AdminProduct = {
  slug: string;
  name: Bi;
  brand: string;
  category: string;
  tagline: Bi;
  description: Bi;
  /** AED. Null shows "Ask for price". */
  price: number | null;
  /** Percent off the price, 0 for no offer. Only applies when a price is set. */
  discount: number;
  /** Photos in order; the first one is the cover. */
  images: string[];
  visible: boolean;
  featured: boolean;
  inStock: boolean;
  updatedAt: number;
};

export type AdPlacement = "home-top" | "home-middle" | "showroom";
export type AdBanner = {
  id: string;
  /** "designed": text and a picture laid out for you. "image": your own finished banner image. */
  style: "designed" | "image";
  label: Bi;
  title: Bi;
  text: Bi;
  cta: Bi;
  link: string;
  image: string;
  /** Wide banner image for the "image" style; optional phone version. */
  mobileImage: string;
  theme: "navy" | "cobalt" | "yellow" | "light";
  placement: AdPlacement;
  active: boolean;
  /** Optional dates, yyyy-mm-dd. Empty means always. */
  starts: string;
  ends: string;
};

export type AdminCategory = { key: string; name: Bi; blurb: Bi; cover: string; visible: boolean };

export type AdminSlide = { id: string; eyebrow: Bi; title: Bi; text: Bi; cta: Bi; link: string; visible: boolean };

export type Announcement = { enabled: boolean; text: Bi; tone: "yellow" | "blue" | "green"; link: string };

export type StoreSettings = {
  storeName: Bi;
  phone: string;
  mobile: string;
  whatsapp: string;
  pcWhatsapp: string;
  email: string;
  address: Bi;
  hours: Bi;
  instagram: string;
  facebook: string;
};

export type EnquiryStatus = "new" | "replied" | "done";
export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  topic: string;
  message: string;
  source: "WhatsApp" | "Cart" | "PC build" | "Call";
  at: number;
  status: EnquiryStatus;
  note: string;
};

/** A brand the store sells, shown in the brands strip on the homepage. */
export type Brand = { id: string; name: string; logo: string; link: string; visible: boolean };
export type BrandsSection = { enabled: boolean; title: Bi; text: Bi };

export type Activity = { id: string; text: string; at: number };

export type AdminData = {
  version: 1;
  products: AdminProduct[];
  categories: AdminCategory[];
  slides: AdminSlide[];
  announcement: Announcement;
  ads: AdBanner[];
  brands: Brand[];
  brandsSection: BrandsSection;
  settings: StoreSettings;
  enquiries: Enquiry[];
  activity: Activity[];
  wishlist: string[];
};

export const ADMIN_KEY = "bp-admin-v1";
export const ADMIN_EVENT = "bp-admin-change";

export function readRaw(): Partial<AdminData> | null {
  try {
    const s = localStorage.getItem(ADMIN_KEY);
    return s ? (JSON.parse(s) as Partial<AdminData>) : null;
  } catch {
    return null;
  }
}

/** Returns false when the browser refused to save (storage full or blocked). */
export function writeRaw(data: AdminData): boolean {
  try {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data));
    window.dispatchEvent(new Event(ADMIN_EVENT));
    return true;
  } catch {
    return false;
  }
}

export function subscribeRaw(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === ADMIN_KEY && cb();
  window.addEventListener("storage", onStorage);
  window.addEventListener(ADMIN_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(ADMIN_EVENT, cb);
  };
}

/** Price after the offer, rounded to whole dirhams. */
export function offerPrice(price: number, discount: number) {
  return Math.round(price * (1 - Math.min(90, Math.max(0, discount)) / 100));
}

/** Whether an ad should show today, given its switch and optional dates. */
export function adIsLive(ad: AdBanner, today = new Date().toISOString().slice(0, 10)) {
  if (!ad.active) return false;
  if (ad.starts && today < ad.starts) return false;
  if (ad.ends && today > ad.ends) return false;
  return true;
}
