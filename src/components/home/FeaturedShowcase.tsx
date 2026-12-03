"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { getCategory, getFeaturedProducts, primaryImage, productHref, renderSrc } from "@/data/catalog";
import { SpecList } from "@/components/products/SpecList";
import { EnquiryActions } from "@/components/products/EnquiryActions";
import { useLocale } from "@/components/layout/LocaleProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const featured = getFeaturedProducts();

/**
 * Pinned horizontal gallery on desktop: vertical scrolling walks the
 * showroom floor product by product. Phones get a native swipe rail.
 */
export function FeaturedShowcase() {
  const { locale, dict } = useLocale();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const dir = locale === "ar" ? 1 : -1;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => dir * distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => setIndex(Math.round(self.progress * (featured.length - 1))),
          },
        });
        // Each product rises from its plinth as its slide arrives.
        gsap.utils.toArray<HTMLElement>("[data-slide-product]").forEach((p) => {
          gsap.fromTo(
            p,
            { yPercent: 18, rotate: -3 },
            {
              yPercent: -6,
              rotate: 0,
              ease: "none",
              scrollTrigger: {
                trigger: p.closest("[data-slide]"),
                containerAnimation: tween,
                start: locale === "ar" ? "right left" : "left right",
                end: locale === "ar" ? "left left" : "right left",
                scrub: true,
              },
            },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [locale] },
  );

  // The pinned section sits inside a wrapper React owns, so GSAP's pin-spacer
  // never displaces a node React needs to remove on navigation.
  return (
    <div>
    <section
      ref={root}
      data-theme="light"
      aria-labelledby="featured-title"
      className="relative overflow-hidden bg-plinth lg:h-[100svh]"
    >
      <div className="shell flex items-end justify-between gap-6 pt-20 lg:absolute lg:inset-x-0 lg:top-0 lg:z-10 lg:pt-[calc(var(--header-h)+1.5rem)]">
        <div>
          <h2 id="featured-title" data-reveal="rise" className="display display-md">
            {dict.home.featuredTitle}
          </h2>
          <p data-reveal className="mt-3 max-w-[44ch] text-steel [--reveal-delay:150ms]">{dict.home.featuredIntro}</p>
        </div>
        <p className="tabular hidden text-sm text-steel lg:block" aria-live="polite">
          {index + 1} / {featured.length}
        </p>
      </div>

      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-16 pt-8 lg:h-full lg:snap-none lg:gap-0 lg:overflow-visible lg:p-0"
      >
        {featured.map((p, i) => {
          const cat = getCategory(p.category);
          return (
            <article
              key={p.slug}
              data-slide
              aria-label={`${p.brand} ${p.name[locale]}`}
              className="relative grid w-[86vw] shrink-0 snap-center grid-rows-[auto_1fr] overflow-hidden rounded-[4px] bg-enamel sm:w-[60vw] lg:h-full lg:w-[100vw] lg:grid-cols-[1.15fr_1fr] lg:grid-rows-1 lg:rounded-none lg:bg-transparent lg:px-[var(--gutter)] lg:pt-[calc(var(--header-h)+7rem)] lg:pb-10"
            >
              {/* Brand as a backdrop sign */}
              <p
                aria-hidden
                className="display pointer-events-none absolute -bottom-[0.12em] start-[2vw] hidden select-none text-[16.12vw] leading-none text-ink/[0.06] lg:block"
              >
                {p.brand}
              </p>

              <div className="relative aspect-square lg:aspect-auto">
                <div aria-hidden className="absolute inset-[14%] rounded-full bg-enamel lg:inset-[10%_14%]" />
                <div data-slide-product className="absolute inset-[2%_8%_10%] lg:inset-[0%_10%_12%]">
                  <Image
                    src={i % 2 ? renderSrc(p.slug, "lit") : primaryImage(p).src}
                    alt={primaryImage(p).alt[locale]}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 50vw, 86vw"
                    className="object-contain"
                  />
                </div>
              </div>

              <div className="relative flex flex-col justify-center gap-5 p-6 lg:p-0 lg:pe-[4vw]">
                <p className="text-sm text-steel">
                  {p.brand}, {cat.name[locale]}
                </p>
                <h3 className="display text-[clamp(1.49rem,2.85vw,3.1rem)]">{p.name[locale]}</h3>
                <p className="max-w-[40ch] text-ink/80">{p.tagline[locale]}</p>
                <SpecList product={p} keys={p.keySpecs} locale={locale} dict={dict} className="max-w-md" />
                <p className="flex items-center gap-3 text-sm">
                  <span className="font-semibold">{dict.common.enquirePrice}</span>
                  <span className="text-steel">{dict.common.demoShort}</span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <EnquiryActions product={p} showCall={false} size="sm" />
                  <Link href={productHref(locale, p)} className="link-draw font-semibold">
                    {dict.common.viewDetails}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
    </div>
  );
}
