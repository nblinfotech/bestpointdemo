"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useLocale } from "@/components/layout/LocaleProvider";

gsap.registerPlugin(useGSAP);

const Reg = ({ className }: { className: string }) => (
  <svg viewBox="0 0 40 40" className={`absolute size-8 ${className}`} aria-hidden>
    <circle cx="20" cy="20" r="11" fill="none" stroke="#2E0A28" strokeWidth="1.2" />
    <path d="M20 2 V38 M2 20 H38" stroke="#2E0A28" strokeWidth="1.2" />
  </svg>
);

/** The page prints itself: a sheet feeds out with the headline on it. */
export function PrinterHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tl = gsap.timeline({ delay: 0.2 });
      tl.from("[data-sheet]", { yPercent: -100, duration: 2.2, ease: "steps(14)" })
        .from("[data-ink]", { clipPath: "inset(0 0 100% 0)", duration: 2.2, ease: "steps(14)" }, 0)
        .from("[data-led]", { opacity: 0.2, repeat: 5, yoyo: true, duration: 0.18 }, 0);
    },
    { scope: root },
  );
  return (
    <section ref={root} data-theme="light" className="relative overflow-hidden bg-enamel pt-[calc(var(--header-h)+1.5rem)]">
      <div className="relative mx-auto w-[min(94vw,60rem)]">
        {/* Printer body */}
        <div className="relative z-20 h-24 rounded-[14px] bg-[linear-gradient(#ffffff,#d5d9d4)] shadow-[0_20px_40px_-20px_rgb(46_10_40/0.4)] md:h-32">
          <div className="absolute inset-x-[8%] bottom-4 h-3 rounded-full bg-[#2E0A28]" />
          <div className="absolute end-[6%] top-5 flex items-center gap-2">
            <span data-led className="size-2.5 rounded-full bg-[#36d27a]" />
            <span className="h-6 w-16 rounded-[4px] bg-ink/85" />
          </div>
          <div className="absolute start-[6%] top-6 flex gap-1.5">
            {["#00a3e0", "#e6007e", "#01953F", "#1b1d22"].map((c) => (
              <span key={c} className="h-7 w-3 rounded-[2px]" style={{ background: c }} />
            ))}
          </div>
        </div>
        {/* Paper */}
        <div className="relative z-10 mx-[7%] -mt-5 overflow-hidden">
          <div data-sheet className="relative bg-white px-[7%] pb-14 pt-16 shadow-[0_30px_60px_-30px_rgb(46_10_40/0.35)]">
            <Reg className="start-3 top-8" />
            <Reg className="end-3 top-8" />
            <div data-ink>
              <p className="tabular text-sm text-ink/60">
                {count} {dict.common.products}
              </p>
              <h1 className="display display-lg mt-3">{dict.categories.printers.title}</h1>
              <p className="lede mt-5 text-ink/80">{dict.categories.printers.intro}</p>
              <div className="mt-8 flex h-3 w-48 overflow-hidden" aria-hidden>
                {["#00a3e0", "#e6007e", "#01953F", "#2E0A28"].map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-12" />
    </section>
  );
}
