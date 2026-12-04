"use client";

import { useEffect, useRef } from "react";
import { Plane } from "lucide-react";
import { exportMarkets } from "@/data/company";
import { useLocale } from "@/components/layout/LocaleProvider";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Export markets from the company profile, shown as a departures board from
 * Dubai. Names flip into place once, when the board scrolls into view.
 */
export function ExportsBoard() {
  const { locale, dict } = useLocale();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || locale === "ar") return; // Arabic is shown as-is; letter flipping would break shaping.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-flip]"));
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        items.forEach((node, i) => {
          const final = node.dataset.flip ?? "";
          const start = performance.now() + i * 35;
          const dur = 650;
          const tick = (now: number) => {
            const t = (now - start) / dur;
            if (t < 0) return requestAnimationFrame(tick);
            if (t >= 1) {
              node.textContent = final;
              return;
            }
            const settled = Math.floor(final.length * t);
            node.textContent =
              final.slice(0, settled) +
              final
                .slice(settled)
                .replace(/[A-Za-z]/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [locale]);

  const regions = [
    { label: dict.home.middleEast, list: exportMarkets.middleEast },
    { label: dict.home.africa, list: exportMarkets.africa },
  ];

  return (
    <section ref={root} data-theme="dark" data-adaptive aria-labelledby="exports-title" className="bg-night pb-24 pt-10 text-white md:pb-32">
      <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
        <div>
          <p data-reveal className="flex items-center gap-3 text-white/60">
            <Plane className="size-5 rtl:-scale-x-100" aria-hidden />
            <span dir="ltr">DXB, Dubai</span>
          </p>
          <h2 id="exports-title" data-reveal="rise" className="display display-lg mt-4">
            {dict.home.exportsTitle}
          </h2>
          <p data-reveal className="lede mt-5 text-white/75 [--reveal-delay:150ms]">{dict.home.exportsIntro}</p>
        </div>
        <div data-reveal-group className="grid gap-8 md:grid-cols-[1fr_2fr]">
          {regions.map((r) => (
            <div key={r.label}>
              <h3 className="mb-3 flex items-baseline justify-between border-b border-white/20 pb-2 font-display font-semibold">
                <span>{r.label}</span>
                <span className="tabular text-sm text-signal-light">{r.list.length}</span>
              </h3>
              <ul className={r.list.length > 6 ? "grid grid-cols-2 gap-x-6 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3" : "grid"}>
                {r.list.map((c) => (
                  <li key={c.en} className="flex items-center gap-2 border-b border-white/10 py-2">
                    <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                    <span data-flip={c[locale]} className="tabular font-medium tracking-wide">
                      {c[locale]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
