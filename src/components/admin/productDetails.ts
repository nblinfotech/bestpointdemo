import type { AdminProduct } from "@/lib/admin/storage";
import { originalContent } from "@/lib/content/apply";

/** Specification names the website knows, in the order of the dictionary. */
export const specNames = Object.entries(originalContent.en.specs).map(([key, en]) => ({ key, en, ar: (originalContent.ar.specs as Record<string, string>)[key] ?? "" }));

export const specValue = (v: string | { en: string; ar: string }) => (typeof v === "string" ? { en: v, ar: "" } : { en: v.en, ar: v.ar });

/** A product with its model, features and specifications filled in from the catalogue when the admin has not set them. */
export function withDetails(p: AdminProduct): AdminProduct {
  const base = originalContent.products.find((x) => x.slug === p.slug);
  return {
    ...p,
    model: p.model ?? base?.model ?? "",
    highlights: p.highlights ?? (base ? { en: [...base.highlights.en], ar: [...base.highlights.ar] } : { en: [], ar: [] }),
    specs: p.specs ?? (base ? base.specs.map((s) => ({ key: s.key, value: specValue(s.value) })) : []),
  };
}

/** Slugs of the sample products the website came with. */
export const sampleSlugs = new Set(originalContent.products.map((p) => p.slug));
