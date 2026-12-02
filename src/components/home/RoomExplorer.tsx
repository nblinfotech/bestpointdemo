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
 * Signature experience: an architectural section of a Dubai apartment.
 * Each room is drawn in line, appliances stand in place, and the store's
 * "point" marks what can be explored.
 *
 * Coordinates are in a 1600 × 900 drawing space.
 */
const W = 1600;
const H = 900;

/** Where each render's floor sits inside its square image (0–1). */
const floorFrac: Partial<Record<RenderKind, number>> = {
  washer: 0.905,
  dishwasher: 0.905,
  "fridge-sbs": 0.922,
  "fridge-dd": 0.922,
  laptop: 0.69,
  "printer-laser": 0.772,
  "printer-ink": 0.772,
  microwave: 0.772,
  airfryer: 0.872,
  kettle: 0.892,
  coffee: 0.872,
  iron: 0.772,
  tv: 0.742,
  "ac-portable": 0.905,
  "ac-split": 0.5,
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
  "fridge-sbs": 0.42,
  laptop: 0.4,
  tv: 0.42,
  kettle: 0.62,
  iron: 0.62,
  "ac-split": 0.5,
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
type Room = { key: "office" | "shop" | "laundry" | "kitchen" | "living" | "bedroom"; items: Item[]; drawing: string[] };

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
  {
    key: "laundry",
    items: [
      { slug: "lg-front-load-washer-9kg", cx: 470, base: 780, size: 450 },
      { slug: "bosch-washer-dryer-10-6", cx: 860, base: 780, size: 450 },
      { slug: "philips-steam-iron", cx: 1310, base: 360, size: 250 },
    ],
    drawing: [
      floor,
      "M240 330 H1100 V780",
      "M240 330 V780",
      ...Array.from({ length: 7 }, (_, i) => `M240 ${390 + i * 60} H1100`),
      ...Array.from({ length: 6 }, (_, i) => `M${300 + i * 140} 330 V780`),
      "M1170 360 H1450",
      "M1190 360 V390 M1430 360 V390",
      "M1180 450 H1460 V700 H1180 Z",
      "M1320 450 V700 M1180 575 H1460",
      "M1220 780 L1240 690 H1420 L1440 780",
    ],
  },
  {
    key: "kitchen",
    items: [
      { slug: "samsung-side-by-side-fridge", cx: 300, base: 780, size: 540 },
      { slug: "bosch-dishwasher-13", cx: 760, base: 780, size: 300 },
      { slug: "panasonic-microwave-27l", cx: 1030, base: 520, size: 330 },
      { slug: "philips-air-fryer-xl", cx: 1260, base: 520, size: 220 },
      { slug: "tefal-kettle", cx: 1430, base: 520, size: 180 },
    ],
    drawing: [
      floor,
      "M590 520 H1530",
      "M590 536 H1530",
      "M610 536 V780 M1530 536 V780",
      "M910 560 V760 H1510 V560 Z",
      "M1210 560 V760",
      "M590 130 H1530 V320 H590 Z",
      "M825 130 V320 M1060 130 V320 M1295 130 V320",
      "M800 225 H850 M1035 225 H1085 M1270 225 H1320",
    ],
  },
  {
    key: "living",
    items: [
      { slug: "daikin-split-ac-2-ton", cx: 800, base: 175, size: 560 },
      { slug: "samsung-55-4k-tv", cx: 800, base: 640, size: 600 },
      { slug: "midea-portable-ac-12000", cx: 1370, base: 780, size: 380 },
    ],
    drawing: [
      floor,
      "M460 640 H1140 V760 H460 Z",
      "M480 760 V780 M1120 760 V780",
      "M630 640 V760 M800 640 V760 M970 640 V760",
      "M80 300 H340 V700 H80 Z",
      "M210 300 V700",
      "M60 280 H360",
      "M100 780 C100 740 130 720 170 720 H300",
    ],
  },
  {
    key: "bedroom",
    items: [
      { slug: "gree-split-ac-1-5-ton", cx: 420, base: 220, size: 560 },
      { slug: "hp-pavilion-14", cx: 1060, base: 560, size: 340 },
      { slug: "canon-pixma-all-in-one", cx: 1350, base: 560, size: 270 },
    ],
    drawing: [
      floor,
      "M110 600 H720 V700 H110 Z",
      "M110 520 V780 M720 640 V780",
      "M110 520 Q110 480 150 480 H260 Q300 480 300 520 V600",
      "M330 600 Q330 560 380 560 H700 Q720 560 720 600",
      "M900 560 H1500",
      "M900 576 H1500",
      "M930 576 V780 M1470 576 V780",
      "M1300 576 V700 H1470",
      "M1060 780 V700 M1010 700 H1110 M1020 700 Q1000 640 1040 620 H1080",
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
  const product = getProduct(selected) ?? getProduct(room.items[0].slug)!;

  const chooseRoom = (i: number) => {
    setRoomIdx(i);
    setSelected(rooms[i].items[0].slug);
  };

  return (
    <section data-theme="light" aria-labelledby="room-title" className="py-24 md:py-32">
      <div className="shell grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <h2 id="room-title" className="display display-lg">
            {dict.home.roomTitle}
          </h2>
          <p className="mt-4 max-w-[40ch] text-steel">{dict.home.roomIntro}</p>
        </div>
        <div role="tablist" aria-label={dict.home.roomTitle} className="flex flex-wrap gap-1.5">
          {rooms.map((r, i) => (
            <button
              key={r.key}
              role="tab"
              id={`room-tab-${r.key}`}
              aria-selected={i === roomIdx}
              aria-controls="room-panel"
              onClick={() => chooseRoom(i)}
              className={cn(
                "focus-plum min-h-11 rounded-[4px] px-4 font-semibold transition-colors",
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
        className="shell mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div className="no-scrollbar -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0" data-lenis-prevent-horizontal>
          <div dir="ltr" className="relative aspect-[16/9] min-w-[46rem] overflow-hidden rounded-[4px] bg-[#F6EEF4]">
            {/* Architectural line drawing, redrawn for each room */}
            <svg key={room.key} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full" aria-hidden>
              <rect x="0" y="780" width={W} height="120" fill="#EADCE6" />
              {room.drawing.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="#2E0A28"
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
                        className="focus-plum group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
                        style={pos.spot}
                      >
                        <span className="hotspot-ring absolute size-6 rounded-full bg-leaf" aria-hidden />
                        <span
                          aria-hidden
                          className={cn(
                            "relative grid size-6 place-items-center rounded-full bg-leaf shadow-[0_0_0_3px_rgb(46_10_40/0.85)] transition-transform duration-300 group-hover:scale-125",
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
            <EnquiryActions product={product} showCall={false} size="sm" />
            <Link href={productHref(locale, product)} className="link-draw w-fit font-semibold text-leaf-light">
              {dict.common.viewDetails}
            </Link>
          </motion.aside>
        </AnimatePresence>
      </div>
    </section>
  );
}
