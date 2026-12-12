"use client";

import { useSyncExternalStore } from "react";
import { readRaw, subscribeRaw } from "@/lib/content/store";
import { upgradeImages } from "@/lib/content/images";
import type { AdminData, AdminProduct } from "./storage";

export { freshSrc, skipOptimise, upgradeImages } from "@/lib/content/images";

/**
 * Read-only view of what the admin panel saved, for the public pages.
 *
 * The server reads the content from MySQL for every page and hands it to the
 * browser with the page (see src/lib/content/apply.ts), so the first paint
 * already shows the admin's prices, banners and wording.
 * The stored text is parsed once per change and shared by every product
 * card on the page, however many there are.
 */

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
  return useSyncExternalStore(subscribeRaw, readRaw, readRaw);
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
