/**
 * Data contracts. These mirror what a CMS or inventory API would return,
 * so swapping the static data for a backend later means only replacing
 * the functions in `src/data/catalog.ts`.
 */
export type Localized = { en: string; ar: string };
export type LocalizedList = { en: string[]; ar: string[] };

export type CategoryKey =
  | "laptops"
  | "printers"
  | "gaming"
  | "drones"
  | "cameras"
  | "servers"
  | "pos"
  | "network";

export type RenderKind =
  | "laptop"
  | "printer-laser"
  | "printer-ink"
  | "gaming-pc"
  | "gaming-laptop"
  | "monitor"
  | "drone"
  | "camera-body"
  | "action-cam"
  | "cctv-bullet"
  | "cctv-dome"
  | "desktop"
  | "server-tower"
  | "server-rack"
  | "receipt-printer"
  | "scanner"
  | "pos-terminal"
  | "router"
  | "switch"
  | "access-point";

export type Finish = "white" | "silver" | "graphite" | "black";

export type SpecKey =
  | "type"
  | "screen"
  | "processor"
  | "memory"
  | "storage"
  | "graphics"
  | "weight"
  | "printType"
  | "printSpeed"
  | "functions"
  | "connectivity"
  | "resolution"
  | "refresh"
  | "dimensions"
  | "ports"
  | "wireless"
  | "bays"
  | "interface"
  | "formFactor"
  | "camera"
  | "flightTime"
  | "range"
  | "sensor"
  | "video"
  | "lens"
  | "nightVision"
  | "protection";

export type Spec = { key: SpecKey; value: string | Localized };

export type ProductImage = {
  src: string;
  alt: Localized;
  width: number;
  height: number;
  /** "cover" fills the frame (photos with their own background); default "contain". */
  fit?: "contain" | "cover";
  /** Credit for freely licensed photos. */
  credit?: { author: string; license: string; licenseUrl: string; source: string; cutout: boolean };
};

export type Product = {
  slug: string;
  name: Localized;
  brand: string;
  /** Model reference. */
  model: string;
  category: CategoryKey;
  /** Short line shown under the name in listings. */
  tagline: Localized;
  description: Localized;
  highlights: LocalizedList;
  specs: Spec[];
  /** Spec keys to surface in listings, in order. */
  keySpecs: SpecKey[];
  /** Generated render used until real photography exists. */
  render: { kind: RenderKind; finish: Finish; accent: string };
  /** Real store photography. When present it replaces the renders. */
  photos?: ProductImage[];
  featured?: boolean;
  /** Only verified products are emitted as Product structured data. */
  verified: boolean;
  /** Confirmed price in AED. Null shows "Enquire for price". */
  price: number | null;
  /** Percent off the price while an offer runs. */
  offer?: number;
  /** Ordering helper for "newest" sort until real dates exist. */
  addedOrder: number;
};

export type Category = {
  key: CategoryKey;
  /** Route segment, or null when the category lives inside /products. */
  route: string | null;
  name: Localized;
  blurb: Localized;
  /** Representative render used in navigation and category panels. */
  cover: string;
};
