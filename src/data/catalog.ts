import { categories, products } from "./products";
import { demoPhotos } from "./demoPhotos";
import type { Category, CategoryKey, Product, ProductImage } from "./types";

/**
 * Catalogue access layer. Pages only talk to these functions. The lists
 * hold the products and departments as saved in the admin panel: they are
 * filled from the database before each page renders (src/lib/content/apply.ts).
 */

export const RENDER_SIZE = 1000;
export const renderViews = ["front", "detail", "lit"] as const;
export type RenderView = (typeof renderViews)[number];

export function getAllProducts(): Product[] {
  return products;
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getCategories(): Category[] {
  return categories;
}

/** Departments the admin has hidden: off the menus, but their pages still open. Filled by applyContent. */
export const hiddenCategories: Category[] = [];

export function getCategory(key: CategoryKey): Category {
  const c = categories.find((cat) => cat.key === key) ?? hiddenCategories.find((cat) => cat.key === key);
  if (!c) throw new Error(`Unknown category ${key}`);
  return c;
}

export function getProductsByCategory(keys: CategoryKey | CategoryKey[]): Product[] {
  const list = Array.isArray(keys) ? keys : [keys];
  return products.filter((p) => list.includes(p.category));
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

export function getBrands(list: Product[] = products): string[] {
  return Array.from(new Set(list.map((p) => p.brand))).sort((a, b) => a.localeCompare(b));
}

export function getRelatedProducts(product: Product, count = 4): Product[] {
  const same = products.filter((p) => p.category === product.category && p.slug !== product.slug);
  const others = products.filter((p) => p.category !== product.category && p.brand === product.brand);
  return [...same, ...others].slice(0, count);
}

export function renderSrc(slug: string, view: RenderView = "front") {
  return `/renders/${slug}-${view}.svg`;
}

/** Sample photo for a product, when one is on file (see scripts/demo-photos.ts). */
export function demoPhoto(product: Pick<Product, "slug" | "brand" | "name">): ProductImage | null {
  const d = demoPhotos[product.slug];
  if (!d) return null;
  return {
    src: d.src,
    alt: { en: `${product.brand} ${product.name.en}`, ar: `${product.brand} ${product.name.ar}` },
    width: d.width,
    height: d.height,
    // Square studio shots on white: fill the frame.
    fit: "cover",
    credit: { ...d.credit, cutout: d.cutout },
  };
}

/** True when the product shows a photo rather than a generated drawing. */
export function hasPhoto(product: Product) {
  return Boolean(product.photos?.length || demoPhotos[product.slug]);
}

/** Images for a product: the store's photos, else a sample photo, else generated renders. */
export function getProductImages(product: Product): ProductImage[] {
  if (product.photos?.length) return product.photos;
  const photo = demoPhoto(product);
  if (photo) return [photo];
  const label = { en: `${product.brand} ${product.name.en}`, ar: `${product.brand} ${product.name.ar}` };
  const viewNames = {
    front: { en: "front view", ar: "منظر أمامي" },
    detail: { en: "close-up detail", ar: "تفاصيل مقربة" },
    lit: { en: "studio lighting", ar: "إضاءة استوديو" },
  };
  return renderViews.map((v) => ({
    src: renderSrc(product.slug, v),
    alt: {
      en: `${label.en}, ${viewNames[v].en}`,
      ar: `${label.ar}، ${viewNames[v].ar}`,
    },
    width: RENDER_SIZE,
    height: RENDER_SIZE,
  }));
}

export function primaryImage(product: Product): ProductImage {
  return getProductImages(product)[0];
}

export function categoryHref(locale: string, category: Category) {
  return category.route ? `/${locale}/${category.route}` : `/${locale}/products?category=${category.key}`;
}

export function productHref(locale: string, product: Product) {
  return `/${locale}/products/${product.slug}`;
}
