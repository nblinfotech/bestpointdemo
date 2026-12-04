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
  image: string;
  visible: boolean;
  featured: boolean;
  inStock: boolean;
  /** Demo listings that came with the site, not the store's real stock. */
  demo: boolean;
  updatedAt: number;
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

export type Activity = { id: string; text: string; at: number };

export type AdminData = {
  version: 1;
  products: AdminProduct[];
  categories: AdminCategory[];
  slides: AdminSlide[];
  announcement: Announcement;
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
