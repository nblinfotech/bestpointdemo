"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLocale } from "@/components/layout/LocaleProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The lid opens on arrival; the page title lives on the screen. */
export function LaptopHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo("[data-lid]", { rotateX: -88 }, { rotateX: -8, duration: 1.8, ease: "expo.inOut", delay: 0.15 });
      gsap.from("[data-screen-text] > *", { opacity: 0, y: 20, stagger: 0.12, delay: 1.3, duration: 0.8, ease: "power3.out" });
      gsap.to("[data-laptop]", {
        scale: 1.12,
        yPercent: 10,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+3rem)] text-enamel">
      <div className="pointer-events-none absolute inset-x-0 top-1/3 h-2/3 bg-[radial-gradient(ellipse_at_center,rgb(36_64_240/0.35),transparent_65%)]" aria-hidden />
      <div data-laptop className="relative mx-auto w-[min(92vw,64rem)] [perspective:1800px]">
        <div data-lid className="relative origin-bottom [transform-style:preserve-3d]" style={{ transform: "rotateX(-8deg)" }}>
          <div className="aspect-[16/10] rounded-t-[14px] bg-[#1d212b] p-[1.6%] shadow-[0_0_0_1px_rgb(255_255_255/0.08)]">
            <div className="relative h-full overflow-hidden rounded-[4px] bg-[linear-gradient(135deg,#0e1430,#2440f0_60%,#ffd31a)]">
              <div data-screen-text className="keep-dark absolute inset-0 flex flex-col justify-end p-[6%]">
                <p className="tabular text-[clamp(0.7rem,1.3vw,0.95rem)] text-enamel/70">
                  {count} {dict.common.products}
                </p>
                <h1 className="display text-[clamp(1.86rem,6.82vw,5.89rem)]">{dict.categories.laptops.title}</h1>
                <p className="mt-2 max-w-[40ch] text-[clamp(0.85rem,1.5vw,1.15rem)] text-enamel/85">{dict.categories.laptops.intro}</p>
              </div>
              <span className="absolute end-[7%] top-[12%] aspect-square w-[9%] rounded-full bg-signal" aria-hidden />
            </div>
          </div>
        </div>
        <div aria-hidden className="relative -mx-[6%] h-[clamp(0.9rem,2.2vw,1.6rem)] rounded-b-[18px] bg-[linear-gradient(#3a3f4b,#1b1e25)]">
          <span className="absolute left-1/2 top-0 h-[40%] w-[14%] -translate-x-1/2 rounded-b-[6px] bg-[#111318]" />
        </div>
        <div aria-hidden className="mx-auto mt-3 h-6 w-[90%] rounded-[50%] bg-black/60 blur-xl" />
      </div>
    </section>
  );
}
