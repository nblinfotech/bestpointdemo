"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { defaultBrands, defaultBrandsSection } from "@/data/brands";
import type { Brand } from "@/lib/admin/storage";
import { useAdminData } from "@/lib/admin/live";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { asset } from "@/lib/asset";

/**
 * The brands the store sells, as a slowly moving logo wall. Set in the admin
 * panel (names, logos, order, on/off); each tile opens that brand's products.
 */
export function BrandsStrip() {
  const { locale } = useLocale();
  const data = useAdminData();
  const reduced = useReducedMotion();
  const section = data?.brandsSection ?? defaultBrandsSection;
  const brands = (data?.brands ?? defaultBrands).filter((b) => b.visible && b.name.trim());
  if (!section.enabled || !brands.length) return null;

  const pick = (b: { en: string; ar: string }) => (locale === "ar" && b.ar.trim() ? b.ar : b.en);
  const still = brands.length < 6;
  // Two rows: the top drifts right, the bottom drifts left. Both can be swiped or dragged.
  const half = Math.ceil(brands.length / 2);
  const rows = still ? [brands] : [brands.slice(0, half), brands.slice(half).length ? brands.slice(half) : brands];

  return (
    <section aria-labelledby="brands-title" className="overflow-hidden bg-enamel py-16 text-ink md:py-24">
      <div className="shell flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="brands-title" className="display display-lg">
            {pick(section.title)}
          </h2>
          {pick(section.text) && <p className="lede mt-4 text-steel">{pick(section.text)}</p>}
        </div>
        <Link href={`/${locale}/products`} className="font-display font-semibold text-cobalt underline-offset-4 hover:underline">
          {locale === "ar" ? "تصفح كل المنتجات" : "Browse all products"}
        </Link>
      </div>

      {still ? (
        <ul className="shell mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {brands.map((b) => (
            <li key={b.id}>
              <BrandTile brand={b} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 grid gap-3" dir="ltr">
          {rows.map((row, r) => (
            <BrandRow key={r} row={row} toRight={r % 2 === 0} auto={!reduced} />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * One row of brands that scrolls by itself and can also be scrolled by hand
 * (swipe, trackpad, or drag with the mouse). The list is held twice, so the
 * row loops without an end. Auto-scroll pauses while someone is using it.
 */
function BrandRow({ row, toRight, auto }: { row: Brand[]; toRight: boolean; auto: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const SPEED = 38; // pixels per second
    const period = () => el.scrollWidth / 2;
    let pos = toRight ? period() : 0;
    let last = 0;
    let raf = 0;
    let hover = false;
    let pausedUntil = 0;
    let drag: { x: number; start: number; moved: boolean } | null = null;
    const pause = (ms = 2500) => (pausedUntil = performance.now() + ms);
    const wrap = () => {
      const p = period();
      if (p <= 0) return;
      if (pos <= 0) pos += p;
      else if (pos >= p) pos -= p;
    };
    const apply = () => {
      wrap();
      el.scrollLeft = pos;
    };
    apply();

    const tick = (t: number) => {
      const dt = last ? Math.min(64, t - last) : 0;
      last = t;
      if (auto && !hover && !drag && t > pausedUntil) {
        pos += ((toRight ? -1 : 1) * SPEED * dt) / 1000;
        apply();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Scrolled by hand (swipe, wheel, keyboard): follow it, keep the loop endless.
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - pos) < 1.5) return;
      pos = el.scrollLeft;
      pause();
      const p = period();
      if (pos <= 1 || pos >= p) apply();
    };
    // Drag with the mouse on desktop.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, start: pos, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (drag.moved) {
        pos = drag.start - dx;
        apply();
        drag.start += pos - (drag.start - dx); // keep dragging smooth across a wrap
      }
    };
    const onUp = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      pause();
      if (moved) {
        // A drag is not a tap: do not open the brand under the pointer.
        const stop = (ev: Event) => (ev.preventDefault(), ev.stopPropagation());
        el.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => el.removeEventListener("click", stop, { capture: true }), 0);
      }
    };
    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && (hover = true);
    const onLeave = () => (hover = false);
    const onTouch = () => pause(3000);
    const onFocus = () => (hover = true);
    const onBlur = () => (hover = false);

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("touchstart", onTouch, { passive: true });
    el.addEventListener("wheel", onTouch, { passive: true });
    el.addEventListener("focusin", onFocus);
    el.addEventListener("focusout", onBlur);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("touchstart", onTouch);
      el.removeEventListener("wheel", onTouch);
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("focusout", onBlur);
    };
  }, [toRight, auto, row.length]);

  return (
    <div
      ref={ref}
      className="cursor-grab select-none overflow-x-auto [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-3 py-1">
        {[...row, ...row].map((b, i) => (
          <li key={`${b.id}-${i}`} className="w-44 shrink-0 md:w-52" aria-hidden={i >= row.length || undefined}>
            <BrandTile brand={b} hidden={i >= row.length} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function BrandTile({ brand, hidden }: { brand: Brand; hidden?: boolean }) {
  const { locale } = useLocale();
  const link = brand.link.trim();
  const external = /^https?:\/\//.test(link);
  const href = !link ? null : external ? link : `/${locale}${link.startsWith("/") ? link : `/${link}`}`;
  const inner = brand.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(brand.logo)} alt={brand.name} draggable={false} className="max-h-11 max-w-[72%] object-contain transition-transform duration-300 group-hover:scale-105 md:max-h-12" />
  ) : (
    <span className="font-display text-[1.35rem] font-extrabold uppercase tracking-[0.04em] text-[#0e1430] transition-colors group-hover:text-[#2440f0]">{brand.name}</span>
  );
  const cls = "group grid h-24 place-items-center rounded-[18px] bg-white px-4 text-center shadow-[0_1px_2px_rgb(14_20_48/0.06)] ring-1 ring-[#0e1430]/8 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgb(14_20_48/0.45)] md:h-28";
  if (!href) return <div className={cls}>{inner}</div>;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" draggable={false} className={cls} tabIndex={hidden ? -1 : undefined} aria-label={brand.name}>
      {inner}
    </a>
  ) : (
    <Link href={href} draggable={false} className={cls} tabIndex={hidden ? -1 : undefined} aria-label={brand.name}>
      {inner}
    </Link>
  );
}
