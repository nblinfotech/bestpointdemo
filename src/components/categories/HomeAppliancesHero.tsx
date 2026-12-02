"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { categoryHref, getCategory, getProductsByCategory } from "@/data/catalog";
import type { CategoryKey } from "@/data/types";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

const keys: CategoryKey[] = ["washing", "cooling", "large", "small"];

/** An editorial index. The department's product follows the cursor. */
export function HomeAppliancesHero({ count }: { count: number }) {
  const { locale, dict } = useLocale();
  const [hover, setHover] = useState<number | null>(null);
  const follower = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();

  const onMove = (e: React.PointerEvent) => {
    if (!follower.current) return;
    follower.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  };

  return (
    <section data-theme="light" className="relative pt-[calc(var(--header-h)+3rem)]" onPointerMove={fine ? onMove : undefined}>
      <div className="shell grid gap-6 pb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="tabular text-sm text-steel">
            {count} {dict.common.products}
          </p>
          <h1 className="display display-xl mt-3">{dict.categories.homeAppliances.title}</h1>
        </div>
        <p className="lede text-ink/80">{dict.categories.homeAppliances.intro}</p>
      </div>
      <nav aria-label={dict.categories.homeAppliances.indexHint} className="shell">
        <ul className="border-t-2 border-ink">
          {keys.map((k, i) => {
            const c = getCategory(k);
            return (
              <li key={k} className="border-b border-[var(--line)]">
                <Link
                  href={categoryHref(locale, c)}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  className="group grid grid-cols-[1fr_auto] items-center gap-4 py-4 md:grid-cols-[1fr_1fr_auto] md:py-5"
                >
                  <span className="display text-[clamp(1.49rem,3.72vw,3.6rem)] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-4 group-hover:text-plum rtl:group-hover:-translate-x-4">
                    {c.name[locale]}
                  </span>
                  <span className="hidden max-w-[34ch] text-ink/70 md:block">{c.blurb[locale]}</span>
                  <span className="flex items-center gap-3">
                    <span className="tabular text-sm text-steel">{getProductsByCategory(k).length}</span>
                    <span className="relative size-16 rounded-[4px] bg-plinth md:hidden">
                      <Image src={c.cover} alt="" fill unoptimized sizes="64px" className="object-contain p-1" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {fine && (
        <div ref={follower} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40 hidden size-[22rem] md:block">
          {keys.map((k, i) => (
            <Image
              key={k}
              src={getCategory(k).cover}
              alt=""
              fill
              unoptimized
              sizes="22rem"
              className={cn(
                "object-contain transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)]",
                hover === i ? "scale-100 opacity-100" : "scale-75 opacity-0",
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}
