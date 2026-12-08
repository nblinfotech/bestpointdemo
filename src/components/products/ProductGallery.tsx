"use client";

import Image from "next/image";
import { skipOptimise } from "@/lib/admin/live";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { ProductImage } from "@/data/types";
import { getLenis } from "@/components/motion/SmoothScroll";
import { useFinePointer } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/asset";

/** Gallery with hover zoom (desktop), swipe (touch) and a full-screen viewer. */
export function ProductGallery({ images, tint }: { images: ProductImage[]; tint: string }) {
  const { locale, dict } = useLocale();
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [box, setBox] = useState(false);
  const [boxZoom, setBoxZoom] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const touchX = useRef<number | null>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  const rtl = locale === "ar";

  const onMove = (e: React.PointerEvent) => {
    const el = frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  useEffect(() => {
    if (!box) return;
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBox(false);
      if (e.key === "ArrowRight") go(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") go(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    };
  }, [box, go, rtl]);

  const img = images[i];
  const svg = skipOptimise(img.src);

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={frame}
        className={cn("tile group relative aspect-square overflow-hidden rounded-[14px]", tint, fine ? "cursor-zoom-in" : "")}
        onPointerEnter={() => fine && setZoom(true)}
        onPointerLeave={() => setZoom(false)}
        onPointerMove={fine ? onMove : undefined}
        onClick={() => setBox(true)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
          touchX.current = null;
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={img.src}
            className="absolute inset-0"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image
              src={asset(img.src)}
              alt={img.alt[locale]}
              fill
              preload={i === 0}
              loading="eager"
              unoptimized={svg}
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-contain p-[5%] transition-transform duration-300 ease-out"
              style={{
                transformOrigin: "var(--zx, 50%) var(--zy, 50%)",
                transform: zoom ? "scale(2.1)" : "scale(1)",
              }}
            />
          </motion.div>
        </AnimatePresence>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setBox(true);
          }}
          className="focus-cobalt absolute end-3 top-3 grid size-11 place-items-center rounded-[4px] bg-enamel/90 text-ink"
          aria-label={dict.product.zoom}
        >
          <Maximize2 className="size-4" aria-hidden />
        </button>
        {fine && (
          <p className="pointer-events-none absolute bottom-3 start-3 rounded-[3px] bg-enamel/85 px-2 py-0.5 text-xs text-ink/70 opacity-0 transition-opacity group-hover:opacity-100">
            {dict.product.zoomHint}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2" role="group" aria-label={dict.product.gallery}>
        {images.map((im, k) => (
          <button
            key={im.src}
            type="button"
            onClick={() => setI(k)}
            aria-label={im.alt[locale]}
            aria-current={k === i}
            className={cn("focus-cobalt relative size-20 overflow-hidden rounded-[4px] transition-[box-shadow]", tint, k === i ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "opacity-70 hover:opacity-100")}
          >
            <Image src={asset(im.src)} alt="" fill unoptimized={skipOptimise(im.src)} sizes="80px" className="object-contain p-1.5" />
          </button>
        ))}
        <div className="ms-auto flex gap-1.5">
          <button type="button" onClick={() => go(-1)} aria-label={dict.common.previous} className="focus-cobalt grid size-11 place-items-center rounded-[4px] bg-plinth hover:bg-mist">
            <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
          </button>
          <button type="button" onClick={() => go(1)} aria-label={dict.common.next} className="focus-cobalt grid size-11 place-items-center rounded-[4px] bg-plinth hover:bg-mist">
            <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {box && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={img.alt[locale]}
            data-lenis-prevent
            className="fixed inset-0 z-[90] bg-enamel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className={cn("absolute inset-0 overflow-auto", boxZoom ? "cursor-zoom-out" : "cursor-zoom-in")} onClick={() => setBoxZoom((z) => !z)}>
              <div className={cn("relative mx-auto transition-[width,height] duration-500", boxZoom ? "h-[200vh] w-[200vw] max-w-none" : "h-full w-full")}>
                <Image src={asset(img.src)} alt={img.alt[locale]} fill unoptimized={svg} sizes="200vw" className="object-contain p-6" />
              </div>
            </div>
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
              <p className="tabular rounded-[3px] bg-enamel/90 px-2 text-sm">
                {i + 1} / {n}
              </p>
              <button type="button" autoFocus onClick={() => setBox(false)} aria-label={dict.common.close} className="grid size-11 place-items-center rounded-[4px] bg-ink text-enamel">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-6 flex justify-center gap-2">
              <button type="button" onClick={() => go(-1)} aria-label={dict.common.previous} className="grid size-12 place-items-center rounded-[4px] bg-ink text-enamel">
                <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
              </button>
              <button type="button" onClick={() => go(1)} aria-label={dict.common.next} className="grid size-12 place-items-center rounded-[4px] bg-ink text-enamel">
                <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
