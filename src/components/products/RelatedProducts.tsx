"use client";

import type { Product } from "@/data/types";
import { ProductCard } from "./ProductCard";

export function RelatedProducts({ products, title }: { products: Product[]; title: string }) {
  if (!products.length) return null;
  return (
    <section data-theme="light" aria-labelledby="related-title" className="bg-plinth py-20 md:py-28">
      <div className="shell">
        <h2 id="related-title" className="display display-md">
          {title}
        </h2>
        <ul className="no-scrollbar -mx-[var(--gutter)] mt-10 flex snap-x gap-5 overflow-x-auto px-[var(--gutter)] md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
          {products.map((p) => (
            <li key={p.slug} className="w-[72vw] shrink-0 snap-start sm:w-[40vw] md:w-auto">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
