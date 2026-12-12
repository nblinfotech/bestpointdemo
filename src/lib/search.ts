import { categories } from "@/data/products";
import type { Product } from "@/data/types";

function normalise(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[ً-ٰٟ]/g, "") // Arabic diacritics
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s.]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Keyed by the product object: products saved in the admin panel are new objects, so edits are searched.
const haystackCache = new WeakMap<Product, string>();

function haystack(p: Product) {
  const cached = haystackCache.get(p);
  if (cached) return cached;
  const cat = categories.find((c) => c.key === p.category);
  const text = normalise(
    [
      p.brand,
      p.model,
      p.name.en,
      p.name.ar,
      p.tagline.en,
      p.tagline.ar,
      cat?.name.en,
      cat?.name.ar,
      p.specs.map((s) => (typeof s.value === "string" ? s.value : `${s.value.en} ${s.value.ar}`)).join(" "),
    ].join(" "),
  );
  haystackCache.set(p, text);
  return text;
}

/** Every word in the query must appear somewhere in the product text. */
export function searchProducts(list: Product[], query: string) {
  const q = normalise(query);
  if (!q) return list;
  const terms = q.split(" ");
  return list
    .map((p) => {
      const h = haystack(p);
      if (!terms.every((t) => h.includes(t))) return null;
      const brandHit = normalise(p.brand).startsWith(terms[0]) ? 2 : 0;
      const nameHit = normalise(p.name.en).includes(q) || normalise(p.name.ar).includes(q) ? 1 : 0;
      return { p, score: brandHit + nameHit };
    })
    .filter((x): x is { p: Product; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
