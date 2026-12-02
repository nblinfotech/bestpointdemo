"use client";

import Image from "next/image";
import Link from "next/link";
import { getProductsByCategory, primaryImage, productHref } from "@/data/catalog";
import { useLocale } from "@/components/layout/LocaleProvider";

/** A kitchen counter: every small appliance stands in line. */
export function SmallHero({ count }: { count: number }) {
  const { locale, dict } = useLocale();
  const items = getProductsByCategory("small");
  return (
    <section data-theme="light" className="relative overflow-hidden bg-[#f6e7a6] pt-[calc(var(--header-h)+2.5rem)]">
      <div className="shell">
        <p className="tabular text-sm text-ink/60">
          {count} {dict.common.products}
        </p>
        <h1 className="display display-xl mt-3 max-w-[9ch]">{dict.categories.small.title}</h1>
        <p className="lede mt-5 text-ink/80">{dict.categories.small.intro}</p>
      </div>
      <div className="relative mt-10">
        <ul className="no-scrollbar shell flex items-end gap-2 overflow-x-auto pb-0 md:grid md:grid-cols-6 md:overflow-visible">
          {items.map((p) => (
            <li key={p.slug} className="w-40 shrink-0 md:w-auto">
              <Link href={productHref(locale, p)} className="group relative block">
                <Image
                  src={primaryImage(p).src}
                  alt={primaryImage(p).alt[locale]}
                  width={1000}
                  height={1000}
                  unoptimized
                  className="-mb-[8%] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-4"
                />
                <span className="absolute inset-x-0 -top-2 text-center text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {p.name[locale]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden className="h-5 bg-[#c9a94a]" />
        <div aria-hidden className="h-10 bg-[#e8d48a]" />
      </div>
    </section>
  );
}
