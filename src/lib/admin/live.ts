"use client";

import { useSyncExternalStore } from "react";
import { demoPhotos } from "@/data/demoPhotos";
import { ADMIN_KEY, subscribeRaw, type AdminData, type AdminProduct } from "./storage";

/**
 * Read-only view of what the admin panel saved, for the public pages.
 * The stored text is parsed once per change and shared by every product
 * card on the page, however many there are.
 */
const readStored = () => {
  try {
    return localStorage.getItem(ADMIN_KEY);
  } catch {
    return null;
  }
};

let lastRaw: string | null = null;
let lastParsed: Partial<AdminData> | null = null;
let lastProducts: Map<string, AdminProduct> | null = null;

function parsed(raw: string | null) {
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastProducts = null;
    try {
      lastParsed = raw ? (JSON.parse(raw) as Partial<AdminData>) : null;
    } catch {
      lastParsed = null;
    }
  }
  return lastParsed;
}

export function useAdminRaw() {
  return useSyncExternalStore(subscribeRaw, readStored, () => null);
}

export function useAdminData(): Partial<AdminData> | null {
  return parsed(useAdminRaw());
}

function productMap(raw: string | null) {
  const data = parsed(raw);
  if (!data?.products) return null;
  if (!lastProducts) {
    lastProducts = new Map(
      (data.products as (AdminProduct & { image?: string })[]).map((p) => [
        p.slug,
        { ...p, discount: p.discount ?? 0, images: upgradeImages(p.slug, p.images ?? (p.image ? [p.image] : [])) },
      ]),
    );
  }
  return lastProducts;
}

/** The admin's version of a product, or null when the admin has not saved anything. */
export function useLiveProduct(slug: string): AdminProduct | null {
  return productMap(useAdminRaw())?.get(slug) ?? null;
}

/** Images that next/image should not try to optimise: drawings, uploads and outside links. */
export const skipOptimise = (src: string) => src.endsWith(".svg") || !src.startsWith("/");

/**
 * Saved data can point at the drawn render, or at an older version of the
 * sample photo whose file has since been replaced. Swap either for the
 * current photo so old saves never show a broken picture.
 */
export function upgradeImages(slug: string, images: string[]) {
  const photo = demoPhotos[slug]?.src;
  if (!photo) return images;
  const outdated = (src: string) =>
    src === `/renders/${slug}-front.svg` || (src !== photo && new RegExp(`^/products/${slug}(-[0-9a-f]{8})?\\.(webp|jpe?g|png)$`).test(src));
  return images.map((src) => (outdated(src) ? photo : src));
}

/** Any older sample-photo path (from an ad, say) mapped to the current file. */
export function freshSrc(src: string) {
  const m = /^\/products\/(.+)-[0-9a-f]{8}\.(webp|jpe?g|png)$/.exec(src);
  return m && demoPhotos[m[1]] ? demoPhotos[m[1]].src : src;
}
