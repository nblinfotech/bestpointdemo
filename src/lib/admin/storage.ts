/**
 * Shapes of the content the admin panel edits. It is stored in MySQL on the
 * server (src/lib/server/content.ts); the panel loads and saves it through
 * /api/admin/content and the public pages read it from /api/content.
 * This file stays light and imports no catalogue data.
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
  /** Model reference. Empty or missing keeps the catalogue's. */
  model?: string;
  /** "Key features" list. Missing keeps the catalogue's. */
  highlights?: { en: string[]; ar: string[] };
  /** Specifications, keyed by the spec names in the dictionary. Missing keeps the catalogue's. */
  specs?: AdminSpec[];
};

export type AdminSpec = { key: string; value: Bi };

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
  /** The address in parts, as the site, maps and search engines use it. */
  addressParts?: AddressParts;
  /** Google Maps link for "Get directions". Empty builds one from the address. */
  mapsLink?: string;
};

export type AddressParts = { building: Bi; landmark: Bi; street: Bi; area: Bi; city: Bi };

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
  /**
   * Edited wording, by the key of the text in the "Website text" editor
   * (see src/lib/content/texts.ts). Only changed texts are stored.
   */
  texts?: Record<string, Bi>;
};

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
