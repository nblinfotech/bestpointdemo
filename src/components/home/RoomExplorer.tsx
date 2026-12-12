"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { getProduct, primaryImage, productHref } from "@/data/catalog";
import type { Product, RenderKind } from "@/data/types";
import { SpecList } from "@/components/products/SpecList";
import { EnquiryActions } from "@/components/products/EnquiryActions";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

/**
 * Signature experience: an architectural section of an office and a shop.
 * Each space is drawn in line, products stand in place, and the store's
 * "point" marks what can be explored.
 *
 * Coordinates are in a 1600 × 900 drawing space.
 */
const W = 1600;
const H = 900;

/** Where each render's floor sits inside its square image (0–1). */
const floorFrac: Partial<Record<RenderKind, number>> = {
  laptop: 0.69,
  "printer-laser": 0.772,
  "printer-ink": 0.772,
  desktop: 0.792,
  "server-tower": 0.885,
  "server-rack": 0.56,
  "receipt-printer": 0.762,
  scanner: 0.83,
  "pos-terminal": 0.812,
  router: 0.69,
  switch: 0.56,
  "access-point": 0.5,
};
const spotFrac: Partial<Record<RenderKind, number>> = {
  laptop: 0.4,
  desktop: 0.792,
  "server-tower": 0.885,
  "server-rack": 0.56,
  "receipt-printer": 0.762,
  scanner: 0.83,
  "pos-terminal": 0.812,
  router: 0.69,
  switch: 0.56,
  "access-point": 0.5,
};

type Item = { slug: string; cx: number; base: number; size: number };
type Room = { key: "office" | "shop"; items: Item[]; drawing: string[] };

const floor = "M40 780 H1560";
const rooms: Room[] = [
  {
    key: "office",
    items: [
      { slug: "hp-proliant-tower-server", cx: 290, base: 780, size: 360 },
      { slug: "hp-all-in-one-24", cx: 760, base: 520, size: 380 },
      { slug: "tp-link-wifi-router", cx: 1060, base: 300, size: 230 },
      { slug: "hp-laserjet-mono", cx: 1430, base: 560, size: 240 },
    ],
    drawing: [
      floor,
      "M520 520 H1240",
      "M520 536 H1240",
      "M560 536 V780 M1200 536 V780",
      "M980 536 V700 H1200",
      "M920 300 H1200",
      "M940 300 V330 M1180 300 V330",
      "M1340 560 H1540 V780 H1340 Z",
      "M1340 670 H1540",
      "M150 260 H430 V560 H150 Z",
      "M290 260 V560 M150 410 H430",
    ],
  },
  {
    key: "shop",
    items: [
      { slug: "pozer-pos-terminal", cx: 700, base: 540, size: 320 },
      { slug: "epson-thermal-receipt-printer", cx: 960, base: 540, size: 210 },
      { slug: "honeywell-barcode-scanner", cx: 1140, base: 540, size: 200 },
    ],
    drawing: [
      floor,
      "M330 540 H1360",
      "M330 556 H1360",
      "M350 556 V780 H1340 V556",
      "M350 640 H1340",
      "M120 160 H1480",
      "M120 290 H520 M1080 290 H1480",
      "M120 160 V520 M1480 160 V520",
      "M160 200 h60 v80 h-60 Z M240 220 h60 v60 h-60 Z M320 190 h70 v90 h-70 Z",
      "M1120 200 h60 v80 h-60 Z M1200 210 h80 v70 h-80 Z M1300 190 h60 v90 h-60 Z",
    ],
  },
];

function place(item: Item, product: Product) {
  const kind = product.render.kind;
  const ff = floorFrac[kind] ?? 0.9;
  const top = item.base - ff * item.size;
  const left = item.cx - item.size / 2;
  const spot = top + (spotFrac[kind] ?? 0.55) * item.size;
  return {
    box: { left: `${(left / W) * 100}%`, top: `${(top / H) * 100}%`, width: `${(item.size / W) * 100}%` },
    spot: { left: `${(item.cx / W) * 100}%`, top: `${(spot / H) * 100}%` },
  };
}

export function RoomExplorer() {
  const { locale, dict } = useLocale();
  const [roomIdx, setRoomIdx] = useState(0);
  const room = rooms[roomIdx];
  const [selected, setSelected] = useState(room.items[0].slug);
  // Products hidden or deleted in the admin panel drop out of the room.
  const product = getProduct(selected) ?? room.items.map((i) => getProduct(i.slug)).find((p) => p !== undefined);

  const chooseRoom = (i: number) => {
    setRoomIdx(i);
    setSelected(rooms[i].items[0].slug);
  };

  if (!product) return null;

  return (
    <section data-theme="light" aria-labelledby="room-title" className="py-24 md:py-32">
      <div className="shell grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 id="room-title" data-reveal="rise" className="display display-lg">
            {dict.home.roomTitle}
          </h2>
          <p data-reveal className="mt-4 max-w-[40ch] text-steel [--reveal-delay:150ms]">{dict.home.roomIntro}</p>
        </div>
        <div role="tablist" data-reveal aria-label={dict.home.roomTitle} className="flex flex-wrap gap-1.5 [--reveal-delay:250ms]">
          {rooms.map((r, i) => (
            <button
              key={r.key}
              role="tab"
              id={`room-tab-${r.key}`}
              aria-selected={i === roomIdx}
              aria-controls="room-panel"
              onClick={() => chooseRoom(i)}
              className={cn(
                "focus-cobalt min-h-11 rounded-[4px] px-4 font-semibold transition-colors",
                i === roomIdx ? "bg-ink text-enamel" : "bg-plinth hover:bg-mist",
              )}
            >
              {dict.home.rooms[r.key]}
            </button>
          ))}
        </div>
      </div>

      <div
        id="room-panel"
        role="tabpanel"
        aria-labelledby={`room-tab-${room.key}`}
        data-reveal
        className="shell mt-10 grid gap-6 [--reveal-delay:150ms] lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="no-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0" data-lenis-prevent-horizontal>
          <div dir="ltr" className="relative aspect-[16/9] min-w-[46rem] overflow-hidden rounded-[4px] bg-[#e6e9ee]">
            {/* Architectural line drawing, redrawn for each room */}
            <svg key={room.key} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden>
              <rect x="0" y="780" width={W} height="120" fill="#d3d8e0" />
              {room.drawing.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="#0e1430"
                  strokeOpacity={i === 0 ? 0.5 : 0.28}
                  strokeWidth={i === 0 ? 2.5 : 1.6}
                  strokeLinecap="round"
                  className="room-line"
                  style={{ animationDelay: `${i * 40}ms` }}
                />
              ))}
            </svg>

            <AnimatePresence mode="wait">
              <motion.div
                key={room.key}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                {room.items.map((item, i) => {
                  const p = getProduct(item.slug);
                  if (!p) return null;
                  const pos = place(item, p);
                  const isSel = p.slug === product.slug;
                  return (
                    <div key={item.slug}>
                      <motion.div
                        className="pointer-events-none absolute"
                        style={pos.box}
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.25 + i * 0.08, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <Image
                          src={primaryImage(p).src}
                          alt=""
                          width={1000}
                          height={1000}
                          unoptimized
                          className={cn("transition-[filter,opacity] duration-500", !isSel && "opacity-90 saturate-[0.85]")}
                        />
                      </motion.div>
                      <button
                        type="button"
                        onClick={() => setSelected(p.slug)}
                        aria-pressed={isSel}
                        aria-label={`${p.brand} ${p.name[locale]}`}
                        className="focus-cobalt group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                        style={pos.spot}
                      >
                        <span className="hotspot-ring absolute size-6 rounded-full bg-signal" aria-hidden />
                        <span
                          aria-hidden
                          className={cn(
                            "relative grid size-6 place-items-center rounded-full bg-signal shadow-[0_0_0_3px_rgb(14_20_48/0.85)] transition-transform duration-300 group-hover:scale-125",
                            isSel && "scale-125",
                          )}
                        >
                          <span className={cn("size-2 rounded-full bg-ink transition-opacity", isSel ? "opacity-100" : "opacity-0")} />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
            <p dir={locale === "ar" ? "rtl" : "ltr"} className="absolute bottom-3 left-4 text-sm text-ink/55">{dict.home.roomTapHint}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.aside
            key={product.slug}
            aria-live="polite"
            className="flex flex-col gap-4 rounded-[4px] bg-ink p-6 text-enamel"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative -mx-2 aspect-[4/3] rounded-[4px] bg-enamel/[0.06]">
              <Image src={primaryImage(product).src} alt={primaryImage(product).alt[locale]} fill unoptimized sizes="22rem" className="object-contain p-3" />
            </div>
            <p className="text-sm text-enamel/60">{product.brand}</p>
            <h3 className="display text-[1.49rem]">{product.name[locale]}</h3>
            <SpecList product={product} keys={product.keySpecs} locale={locale} dict={dict} tone="dark" />
            <EnquiryActions product={product} showCall={false} size="sm" tone="dark" />
            <Link href={productHref(locale, product)} className="link-draw w-fit font-semibold text-signal-light">
              {dict.common.viewDetails}
            </Link>
          </motion.aside>
        </AnimatePresence>
      </div>
    </section>
  );
}
