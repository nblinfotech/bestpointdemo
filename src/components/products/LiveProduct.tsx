"use client";

import type { Product, ProductImage } from "@/data/types";
import { useLiveProduct } from "@/lib/admin/live";
import { useLocale } from "@/components/layout/LocaleProvider";
import { ProductGallery } from "./ProductGallery";

/** Gallery that uses the photos chosen in the admin panel, cover first, when there are any. */
export function LiveGallery({ product, images, tint }: { product: Product; images: ProductImage[]; tint: string }) {
  const live = useLiveProduct(product.slug);
  const own = live?.images ?? [];
  const changed = own.length > 0 && (own.length !== images.length || own.some((src, i) => src !== images[i]?.src));
  if (!changed) return <ProductGallery images={images} tint={tint} />;
  const name = { en: `${product.brand} ${live?.name.en || product.name.en}`, ar: `${product.brand} ${live?.name.ar || product.name.ar}` };
  const photos: ProductImage[] = own.map((src, i) => ({
    src,
    alt: { en: `${name.en}, photo ${i + 1}`, ar: `${name.ar}، صورة ${i + 1}` },
    width: 1000,
    height: 1000,
  }));
  return <ProductGallery images={photos} tint={tint} />;
}

/** Product name or short line as edited in the admin panel. */
export function LiveText({ product, field }: { product: Product; field: "name" | "tagline" }) {
  const { locale } = useLocale();
  const live = useLiveProduct(product.slug);
  const v = live?.[field];
  if (!v) return <>{product[field][locale]}</>;
  // Keep the catalogue's translation when the admin left it empty and did not change the English.
  return <>{v[locale] || (v.en === product[field].en ? product[field][locale] : v.en) || product[field][locale]}</>;
}
