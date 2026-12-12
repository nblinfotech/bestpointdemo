"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryHref, getCategory, getProduct, getProductsByCategory, primaryImage, productHref } from "@/data/catalog";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { useLocale } from "@/components/layout/LocaleProvider";
import { originalContent } from "@/lib/content/apply";
import type { Product } from "@/data/types";

/** The product as saved in the admin panel, or the original when it has been hidden or deleted (then it is not linked). */
const showcase = (slug: string): { p: Product; live: boolean } => {
  const live = getProduct(slug);
  return live ? { p: live, live: true } : { p: originalContent.products.find((x) => x.slug === slug)!, live: false };
};

/** Annotation anchors, in % of the stage. */
const notes = [
  { key: "screen", x: 50, y: 26, on: "laptop", side: "end" },
  { key: "processor", x: 38, y: 62, on: "laptop", side: "start" },
  { key: "memory", x: 55, y: 66, on: "laptop", side: "end" },
  { key: "storage", x: 46, y: 72, on: "laptop", side: "start" },
  { key: "printType", x: 86, y: 40, on: "printer", side: "start" },
  { key: "functions", x: 80, y: 50, on: "printer", side: "start" },
] as const;

/**
 * The X-ray lens. A circle follows the pointer (or a tap) and reveals a
 * blueprint layer underneath the product with its specification drawn on.
 */
export function TechLens() {
  const { locale, dict } = useLocale();
  const stage = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const interacted = useRef(false);

  // Gentle idle drift until the visitor takes over.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.style.setProperty("--lx", "48%");
    el.style.setProperty("--ly", "48%");
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const loop = (now: number) => {
      if (!interacted.current) {
        const k = (now - start) / 1000;
        el.style.setProperty("--lx", `${50 + Math.sin(k * 0.6) * 22}%`);
        el.style.setProperty("--ly", `${50 + Math.sin(k * 0.9) * 16}%`);
      }
      frame = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const move = (e: React.PointerEvent) => {
    const el = stage.current;
    if (!el) return;
    interacted.current = true;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--lx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--ly", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const techCats = (["laptops", "gaming", "printers"] as const).map((k) => getCategory(k));
  const laptopItem = showcase("dell-inspiron-15");
  const laptop = laptopItem.p;
  const printerItem = showcase("epson-ecotank-all-in-one");
  const printer = printerItem.p;
  // The lens shows these two sample products and their specifications: once they are removed, it steps aside.
  if (!laptopItem.live || !printerItem.live) return null;

  const layer = (xray: boolean) => (
    <>
      <div className="absolute bottom-[14%] end-[2%] w-[38%]">
        <Image
          src={primaryImage(printer).src}
          alt={xray ? "" : primaryImage(printer).alt[locale]}
          width={1000}
          height={1000}
          unoptimized
          className={cn(xray && "xray")}
        />
      </div>
      <div className="absolute bottom-[-2%] start-[6%] w-[74%]">
        <Image
          src={primaryImage(laptop).src}
          alt={xray ? "" : primaryImage(laptop).alt[locale]}
          width={1000}
          height={1000}
          unoptimized
          className={cn(xray && "xray")}
        />
      </div>
    </>
  );

  return (
    <section data-theme="dark" data-adaptive aria-labelledby="tech-title" className="relative overflow-hidden bg-night py-24 text-enamel md:py-32">
      <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center">
        <div>
          <h2 id="tech-title" data-reveal="rise" className="display display-lg">
            {dict.home.techTitle}
          </h2>
          <p data-reveal className="mt-5 max-w-[36ch] text-enamel/70 [--reveal-delay:150ms]">{dict.home.techIntro}</p>
          <ul data-reveal-group className="mt-10 border-t border-enamel/15 [--reveal-delay:200ms]">
            {techCats.map((c) => (
              <li key={c.key} className="border-b border-enamel/15">
                <Link href={categoryHref(locale, c)} className="group flex items-baseline justify-between gap-4 py-4">
                  <span className="display text-[clamp(1.24rem,2.11vw,1.98rem)] transition-colors group-hover:text-signal-light">
                    {c.name[locale]}
                  </span>
                  <span className="tabular text-sm text-enamel/55">{getProductsByCategory(c.key).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div
            ref={stage}
            dir="ltr"
            onPointerMove={(e) => e.pointerType === "mouse" && move(e)}
            onPointerDown={move}
            className="relative aspect-[5/4] cursor-crosshair touch-pan-y overflow-hidden rounded-[4px] bg-[radial-gradient(circle_at_40%_35%,#18216b,#070b1f_70%)]"
            style={{ ["--r" as string]: full ? "150%" : "clamp(5.5rem, 15vw, 11rem)" }}
          >
            {/* Base: the product as you see it in store */}
            <div className="absolute inset-0">{layer(false)}</div>

            {/* Lens: blueprint with the specification drawn on */}
            <div
              aria-hidden
              className="blueprint absolute inset-0 transition-[clip-path] duration-700 ease-[var(--ease-out-expo)]"
              style={{ clipPath: "circle(var(--r) at var(--lx, 50%) var(--ly, 50%))" }}
            >
              {layer(true)}
              {notes.map((n) => {
                const spec = (n.on === "laptop" ? laptop : printer).specs.find((s) => s.key === n.key);
                if (!spec) return null;
                return (
                  <div
                    key={n.key}
                    className="absolute flex items-center gap-2"
                    style={{
                      left: `${n.x}%`,
                      top: `${n.y}%`,
                      transform: n.side === "start" ? "translate(-100%, -50%)" : "translate(0, -50%)",
                      flexDirection: n.side === "start" ? "row-reverse" : "row",
                    }}
                  >
                    <span className="size-2.5 shrink-0 rounded-full bg-signal" />
                    <span className="h-px w-8 bg-signal/80" />
                    <span className="whitespace-nowrap rounded-[2px] bg-night/80 px-2 py-1 text-[0.8rem] leading-tight" dir={locale === "ar" ? "rtl" : "ltr"}>
                      <span className="block text-enamel/60">{dict.specs[n.key]}</span>
                      <span className="tabular block font-semibold">{t(spec.value, locale)}</span>
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Lens rim */}
            <div
              aria-hidden
              className={cn("pointer-events-none absolute inset-0 transition-opacity", full && "opacity-0")}
              style={{
                background:
                  "radial-gradient(circle var(--r) at var(--lx, 50%) var(--ly, 50%), transparent calc(100% - 3px), #ffd31a calc(100% - 2px), #ffd31a 100%, transparent 100%)",
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-enamel/60">{dict.home.techLensHint}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setFull((f) => !f)} aria-pressed={full} className="btn btn-line on-dark min-h-11 text-enamel">
                <span>{dict.product.specifications}</span>
              </button>
              <Link href={laptopItem.live ? productHref(locale, laptop) : categoryHref(locale, getCategory("laptops"))} className="btn btn-signal min-h-11">
                {laptop.brand} {laptop.name[locale]}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
