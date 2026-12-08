import type { Brand, BrandsSection } from "@/lib/admin/storage";

/**
 * Brands shown on the homepage before any are set in the admin panel.
 * Each opens the showroom filtered to that brand. Brands without a logo file
 * show their name as a clean wordmark; logos can be changed in the admin panel.
 */
const names = ["HP", "Dell", "Lenovo", "ASUS", "MSI", "Samsung", "Canon", "Epson", "Brother", "Sony", "DJI", "GoPro", "Hikvision", "TP-Link", "D-Link", "Ubiquiti", "Huawei", "Honeywell"];

/** Brand logos in public/brands, named after the brand id (e.g. "tp-link.svg"). */
const logos = new Set(["hp", "dell", "lenovo", "asus", "msi", "samsung", "canon", "epson", "brother", "sony", "dji", "gopro", "hikvision", "tp-link", "d-link", "ubiquiti", "huawei", "honeywell"]);
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const brandLink = (name: string) => `/products?brand=${encodeURIComponent(name)}`;

export const defaultBrands: Brand[] = names.map((name) => ({
  id: `b-${slug(name)}`,
  name,
  logo: logos.has(slug(name)) ? `/brands/${slug(name)}.svg` : "",
  link: brandLink(name),
  visible: true,
}));

export const defaultBrandsSection: BrandsSection = {
  enabled: true,
  title: { en: "Brands we carry", ar: "العلامات التجارية لدينا" },
  text: {
    en: "Genuine products from the names you trust, with local warranty and support.",
    ar: "منتجات أصلية من العلامات التي تثق بها، مع ضمان ودعم محلي.",
  },
};
