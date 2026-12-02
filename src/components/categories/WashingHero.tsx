"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLocale } from "@/components/layout/LocaleProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A washer door, life size. Scrolling turns the drum. */
export function WashingHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to("[data-drum]", {
        rotate: 720,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.4 },
      });
      gsap.from("[data-door]", { scale: 0.85, rotate: -25, opacity: 0, duration: 1.4, ease: "expo.out" });
    },
    { scope: root },
  );

  const holes = [];
  for (let r = 40; r <= 200; r += 40) {
    const n = Math.round((2 * Math.PI * r) / 34);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r;
      holes.push(<circle key={`${r}-${i}`} cx={(300 + Math.cos(a) * r).toFixed(2)} cy={(300 + Math.sin(a) * r).toFixed(2)} r="5" fill="#fff" opacity="0.16" />);
    }
  }

  return (
    <section ref={root} data-theme="light" className="relative overflow-hidden bg-[#F1E4EE] pt-[calc(var(--header-h)+2rem)]">
      <div className="shell relative z-10 grid min-h-[78svh] content-end gap-6 pb-12 md:pb-16">
        <p className="tabular text-sm text-ink/60">
          {count} {dict.common.products}
        </p>
        <h1 className="display display-xl max-w-[8ch]">{dict.categories.washing.title}</h1>
        <p className="lede text-ink/80">{dict.categories.washing.intro}</p>
      </div>
      <svg
        data-door
        viewBox="0 0 600 600"
        aria-hidden
        className="pointer-events-none absolute -end-[18%] top-[8%] w-[min(88vw,58rem)] max-md:-end-[40%] max-md:top-[14%] max-md:opacity-70"
      >
        <defs>
          <linearGradient id="wh-chrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fafbfc" />
            <stop offset="0.4" stopColor="#9ba2ac" />
            <stop offset="0.6" stopColor="#eef0f3" />
            <stop offset="1" stopColor="#5d636d" />
          </linearGradient>
          <radialGradient id="wh-glass" cx="0.38" cy="0.32" r="0.8">
            <stop offset="0" stopColor="#3a4a78" />
            <stop offset="0.55" stopColor="#121a33" />
            <stop offset="1" stopColor="#05070e" />
          </radialGradient>
        </defs>
        <circle cx="300" cy="300" r="296" fill="url(#wh-chrome)" />
        <circle cx="300" cy="300" r="262" fill="#151821" />
        <circle cx="300" cy="300" r="244" fill="url(#wh-glass)" />
        <g data-drum style={{ transformOrigin: "300px 300px" }}>
          {holes}
          <path d="M300 70 L322 120 L278 120 Z M530 300 L480 322 L480 278 Z M300 530 L278 480 L322 480 Z M70 300 L120 278 L120 322 Z" fill="#fff" opacity="0.1" />
        </g>
        <path d="M300 420 Q380 400 470 430 L470 520 Q300 560 130 520 L130 430 Q220 440 300 420 Z" fill="#8A2574" opacity="0.35" />
        <path d="M140 200 A190 190 0 0 1 340 108" stroke="#fff" strokeWidth="18" strokeLinecap="round" fill="none" opacity="0.25" />
      </svg>
    </section>
  );
}
