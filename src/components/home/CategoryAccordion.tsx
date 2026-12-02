"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { categoryHref, getCategories, getProductsByCategory } from "@/data/catalog";
import type { CategoryKey } from "@/data/types";
import { cn } from "@/lib/cn";
import { useLocale } from "@/components/layout/LocaleProvider";

/** Each department keeps its own colour, like the pages of the company profile. */
const palette: Record<CategoryKey, { bg: string; fg: string; sub: string }> = {
  laptops: { bg: "bg-plum-deep", fg: "text-white", sub: "text-white/75" },
  printers: { bg: "bg-plum", fg: "text-white", sub: "text-white/75" },
  servers: { bg: "bg-night", fg: "text-white", sub: "text-white/70" },
  pos: { bg: "bg-orchid", fg: "text-white", sub: "text-white/75" },
  network: { bg: "bg-[#5c0e4e]", fg: "text-white", sub: "text-white/75" },
  washing: { bg: "bg-[#F1E4EE]", fg: "text-ink", sub: "text-ink/65" },
  cooling: { bg: "bg-[#ECE5F3]", fg: "text-ink", sub: "text-ink/65" },
  large: { bg: "bg-plinth", fg: "text-ink", sub: "text-ink/65" },
  small: { bg: "bg-[#FBE3F0]", fg: "text-ink", sub: "text-ink/65" },
  electronics: { bg: "bg-mist", fg: "text-ink", sub: "text-ink/65" },
};

const order: CategoryKey[] = ["laptops", "printers", "servers", "pos", "network", "washing", "cooling", "large", "small", "electronics"];

export function CategoryAccordion() {
  const { locale, dict } = useLocale();
  const cats = order.map((k) => getCategories().find((c) => c.key === k)!);
  const [active, setActive] = useState(0);

  return (
    <section data-theme="light" aria-labelledby="departments-title" className="py-24 md:py-32">
      <div className="shell mb-10 grid gap-4 md:mb-14 md:grid-cols-[1fr_auto] md:items-end">
        <h2 id="departments-title" className="display display-lg max-w-[16ch]">
          {dict.home.categoriesTitle}
        </h2>
        <p className="max-w-[28ch] text-steel">{dict.home.categoriesIntro}</p>
      </div>

      <ul className="shell flex flex-col gap-1.5 md:h-[min(78vh,46rem)] md:flex-row">
        {cats.map((c, i) => {
          const isActive = i === active;
          const p = palette[c.key];
          const count = getProductsByCategory(c.key).length;
          const id = `dept-${c.key}`;
          return (
            <li
              key={c.key}
              onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
              className={cn(
                "relative overflow-hidden rounded-[4px] transition-[flex-grow,height] duration-700 ease-[var(--ease-out-expo)]",
                p.bg,
                p.fg,
                "md:h-auto md:min-w-0",
                isActive ? "h-[30rem] md:flex-[6_1_0%]" : "h-[4.5rem] md:flex-[1_1_0%]",
              )}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isActive}
                  aria-controls={id}
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={cn(
                    "focus-plum flex w-full items-center justify-between gap-3 px-5 text-start md:absolute md:inset-0 md:flex-col md:items-center md:justify-end md:px-0 md:pb-6",
                    "h-[4.5rem] md:h-auto",
                    isActive && "md:pointer-events-none md:opacity-0",
                  )}
                >
                  <span className="display text-[1.35rem] md:rotate-180 md:whitespace-nowrap md:text-[clamp(1.24rem,1.74vw,1.74rem)] md:[writing-mode:vertical-rl]">
                    {c.name[locale]}
                  </span>
                  <span className={cn("tabular text-sm md:hidden", p.sub)}>{count}</span>
                </button>
              </h3>

              <div
                id={id}
                hidden={!isActive}
                className="absolute inset-0 flex flex-col justify-end p-5 pt-[4.5rem] md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:p-10"
              >
                <div className="relative z-10 order-2 flex flex-col justify-end gap-3 md:order-1 md:gap-4 md:pb-2">
                  <span className={cn("tabular text-sm", p.sub)}>
                    {count} {count === 1 ? dict.common.product : dict.common.products}
                  </span>
                  <p className="display hidden text-[clamp(1.8rem,2.8vw,3rem)] md:block">{c.name[locale]}</p>
                  <p className={cn("max-w-[32ch] max-md:text-[0.95rem]", p.sub)}>{c.blurb[locale]}</p>
                  <Link
                    href={categoryHref(locale, c)}
                    className={cn("btn w-fit", p.fg === "text-ink" ? "btn-ink" : "btn-leaf")}
                  >
                    {dict.common.explore} {c.name[locale]}
                  </Link>
                </div>
                <div className="pointer-events-none relative order-1 mb-3 min-h-0 flex-1 md:order-2 md:mb-0 md:-my-6">
                  <Image
                    src={c.cover}
                    alt=""
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 40vw, 90vw"
                    className={cn(
                      "object-contain transition-transform duration-[1.2s] ease-[var(--ease-out-expo)]",
                      isActive ? "scale-100 md:scale-[1.3]" : "scale-90",
                    )}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
