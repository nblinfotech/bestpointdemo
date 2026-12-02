/**
 * Data contracts. These mirror what a CMS or inventory API would return,
 * so swapping the static data for a backend later means only replacing
 * the functions in `src/data/catalog.ts`.
 */
export type Localized = { en: string; ar: string };
export type LocalizedList = { en: string[]; ar: string[] };

export type CategoryKey =
  | "large"
  | "washing"
  | "cooling"
  | "laptops"
  | "printers"
  | "small"
  | "electronics"
  | "servers"
  | "pos"
  | "network";

export type RenderKind =
  | "washer"
  | "dishwasher"
  | "fridge-sbs"
  | "fridge-dd"
  | "ac-split"
  | "ac-portable"
  | "laptop"
  | "printer-laser"
  | "printer-ink"
  | "airfryer"
  | "blender"
  | "kettle"
  | "microwave"
  | "iron"
  | "coffee"
  | "tv"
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
  | "capacity"
  | "spin"
  | "energy"
  | "programmes"
  | "coolingCapacity"
  | "tonnage"
  | "compressor"
  | "coverage"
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
  | "power"
  | "volume"
  | "resolution"
  | "refresh"
  | "placeSettings"
  | "noise"
  | "dimensions"
  | "ports"
  | "wireless"
  | "bays"
  | "interface"
  | "formFactor";

export type Spec = { key: SpecKey; value: string | Localized };

export type ProductImage = { src: string; alt: Localized; width: number; height: number };

export type Product = {
  slug: string;
  name: Localized;
  brand: string;
  /** Model reference. Demonstration products carry a DEMO reference. */
  model: string;
  category: CategoryKey;
  /** Short line shown under the name in listings. */
  tagline: Localized;
  description: Localized;
  highlights: LocalizedList;
  specs: Spec[];
  /** Spec keys to surface in listings, in order. */
  keySpecs: SpecKey[];
  /** Generated demonstration render used until real photography exists. */
  render: { kind: RenderKind; finish: Finish; accent: string };
  /** Real store photography. When present it replaces the renders. */
  photos?: ProductImage[];
  featured?: boolean;
  /** Only verified products are emitted as Product structured data. */
  verified: boolean;
  /** Confirmed price in AED. Null shows "Enquire for price". */
  price: number | null;
  /** Ordering helper for "newest" sort until real dates exist. */
  addedOrder: number;
};

export type Category = {
  key: CategoryKey;
  /** Route segment, or null when the category lives inside /products. */
  route: string | null;
  name: Localized;
  blurb: Localized;
  group: "home" | "tech";
  /** Representative render used in navigation and category panels. */
  cover: string;
};
