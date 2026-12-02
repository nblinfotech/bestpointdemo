"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { generalEnquiryMessage, whatsappLink } from "@/config/site";
import { renderSrc } from "@/data/catalog";
import { usePointerParallax } from "@/hooks/usePointerParallax";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { MagneticLink } from "@/components/ui/MagneticButton";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useLocale } from "@/components/layout/LocaleProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The campaign hero. Products are sandwiched between lines of signage type:
 * the washer sits in front of the first line and behind the last, the laptop
 * in front of everything. Layers move with the pointer at different depths
 * and pull apart on scroll.
 */
export function Hero() {
  const { locale, dict } = useLocale();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  usePointerParallax(stage, fine);
  const rtl = locale === "ar";

  useGSAP(
    () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
      const skipIntro = document.documentElement.dataset.intro === "skip";
      const delay = skipIntro ? 0.1 : 1.85;

      gsap.from("[data-hero-line] > span", {
        yPercent: 105,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.09,
        delay,
      });
      gsap.from("[data-hero-product]", {
        y: 80,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        stagger: 0.1,
        delay: delay + 0.2,
      });
      gsap.from("[data-hero-board]", {
        scaleY: 0,
        transformOrigin: "50% 100%",
        duration: 1.2,
        ease: "expo.inOut",
        delay: delay - 0.1,
      });
      gsap.from("[data-hero-foot]", { opacity: 0, y: 20, duration: 0.9, ease: "power3.out", delay: delay + 0.5 });

      const dir = rtl ? -1 : 1;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      tl.to("[data-hero-line='0']", { xPercent: -14 * dir, ease: "none" }, 0)
        .to("[data-hero-line='1']", { xPercent: 12 * dir, ease: "none" }, 0)
        .to("[data-hero-line='2']", { xPercent: -8 * dir, ease: "none" }, 0)
        .to("[data-depth='washer']", { yPercent: -18, ease: "none" }, 0)
        .to("[data-depth='laptop']", { yPercent: -45, xPercent: 10 * dir, ease: "none" }, 0)
        .to("[data-depth='ac']", { yPercent: -70, ease: "none" }, 0)
        .to("[data-hero-board]", { yPercent: 12, ease: "none" }, 0);
    },
    { scope: root, dependencies: [rtl] },
  );

  const lines = dict.home.heroLines;
  // Layer helper: translate by pointer at a given depth.
  const depth = (d: number) =>
    ({
      transform: `translate3d(calc(var(--px, 0) * ${d}px), calc(var(--py, 0) * ${d * 0.6}px), 0)`,
    }) as React.CSSProperties;

  return (
    <section
      ref={root}
      data-theme="light"
      aria-labelledby="hero-title"
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[var(--header-h)]"
    >
      <div ref={stage} className="relative flex flex-1 flex-col justify-center max-lg:justify-start max-lg:pt-6">
        <h1
          id="hero-title"
          className="display shell relative z-10 w-full text-[clamp(3.6rem,15.5vw,15.5rem)] text-ink lg:text-[clamp(4rem,13.2vw,15.5rem)] rtl:text-[clamp(3rem,10vw,11rem)]"
        >
          <span data-hero-line="0" className="relative z-10 block overflow-hidden pb-[0.04em]">
            <span className="block">{lines[0]}</span>
          </span>
          <span data-hero-line="1" className="relative z-30 block overflow-hidden pb-[0.04em] text-end">
            <span className="block">{lines[1]}</span>
          </span>
          <span data-hero-line="2" className="relative z-30 block overflow-hidden pb-[0.04em]">
            <span className="type-outline-ink block max-lg:text-[0.74em]">{lines[2]}</span>
          </span>
        </h1>

        {/* Product layers: absolute over the type on desktop, their own stage on phones */}
        <div aria-hidden className="pointer-events-none relative h-[86vw] max-h-[30rem] lg:absolute lg:inset-0 lg:h-auto lg:max-h-none">
          <div
            data-hero-board
            className="absolute -z-10 bg-cobalt max-lg:start-[16%] max-lg:end-0 max-lg:bottom-[8%] max-lg:top-[10%] lg:bottom-0 lg:start-[17%] lg:top-[46%] lg:w-[27%] rtl:lg:start-[40%]"
          >
            <span className="absolute inset-x-0 top-[12%] h-px bg-enamel/25" />
            <span className="absolute bottom-[8%] end-[8%] text-[0.8rem] text-enamel/75 max-lg:top-[6%] max-lg:bottom-auto max-lg:start-[6%] max-lg:end-auto">{dict.nav.store}</span>
          </div>
          <div data-depth="ac" className="absolute end-[3%] top-[-3%] z-20 w-[27%] max-lg:end-[-6%] max-lg:top-[-6%] max-lg:w-[64%]">
            <div data-hero-product style={depth(-26)} className="will-change-transform">
              <Image src={renderSrc("gree-split-ac-1-5-ton")} alt="" width={1000} height={1000} unoptimized preload loading="eager" />
            </div>
          </div>
          <div
            data-depth="washer"
            className="absolute start-[14%] top-[22%] z-20 w-[min(36%,34rem)] rtl:lg:start-[37%] rtl:lg:w-[min(32%,30rem)] max-lg:start-[-4%] max-lg:top-auto max-lg:bottom-0 max-lg:w-[62%]"
          >
            <div data-hero-product style={depth(18)} className="will-change-transform">
              <Image src={renderSrc("lg-front-load-washer-9kg")} alt="" width={1000} height={1000} unoptimized preload loading="eager" />
            </div>
          </div>
          <div data-depth="laptop" className="absolute bottom-[-12%] end-[2%] z-40 w-[28%] max-lg:end-[-8%] max-lg:bottom-[-6%] max-lg:w-[60%]">
            <div data-hero-product style={depth(40)} className="will-change-transform">
              <Image src={renderSrc("dell-inspiron-15")} alt="" width={1000} height={1000} unoptimized preload loading="eager" />
            </div>
          </div>
        </div>
      </div>

      <div
        data-hero-foot
        className="shell relative z-50 grid gap-6 pb-24 pt-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:pb-10"
      >
        <p className="lede max-w-[34ch] text-ink/85">{dict.home.heroIntro}</p>
        <div className="flex flex-wrap gap-2">
          <MagneticLink href={`/${locale}/products`} className="btn-ink">
            {dict.home.heroExplore}
          </MagneticLink>
          <MagneticLink href={whatsappLink(generalEnquiryMessage(locale))} className="btn-signal">
            <WhatsAppIcon className="size-5" />
            <span>{dict.home.heroWhatsapp}</span>
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}
