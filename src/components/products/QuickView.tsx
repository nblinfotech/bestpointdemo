"use client";

import { PriceTag } from "@/components/products/LivePrice";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { getCategory, getProductImages, productHref } from "@/data/catalog";
import type { Product } from "@/data/types";
import { getLenis } from "@/components/motion/SmoothScroll";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";
import { SpecList } from "./SpecList";
import { EnquiryActions } from "./EnquiryActions";
import { asset } from "@/lib/asset";

export function QuickView({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { locale, dict } = useLocale();
  const [img, setImg] = useState(0);
  const dialog = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(product?.slug);
  if (current !== product?.slug) {
    setCurrent(product?.slug);
    setImg(0);
  }

  useEffect(() => {
    if (!product) return;
    const prev = document.activeElement as HTMLElement | null;
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const id = window.setTimeout(() => dialog.current?.querySelector<HTMLElement>("button")?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>("a, button");
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
      document.documentElement.style.overflow = "";
      prev?.focus?.();
    };
  }, [product, onClose]);

  const images = product ? getProductImages(product) : [];

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-end justify-center bg-[rgb(7_11_31/0.6)] md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="qv-title"
            data-lenis-prevent
            className="relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-t-[8px] bg-enamel md:grid-cols-[1.1fr_1fr] md:rounded-[6px]"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              className="focus-cobalt absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-[4px] bg-enamel hover:bg-plinth"
              aria-label={dict.common.close}
            >
              <X className="size-5" aria-hidden />
            </button>
            <div className="bg-plinth p-4 md:p-6">
              <div className="relative aspect-square">
                <AnimatePresence mode="wait">
                  <motion.div key={img} className="absolute inset-0" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                    <Image src={asset(images[img].src)} alt={images[img].alt[locale]} fill unoptimized={images[img].src.endsWith(".svg")} sizes="(min-width: 768px) 520px, 100vw" className="object-contain" />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-3 flex gap-2">
                {images.map((im, i) => (
                  <button
                    key={im.src}
                    type="button"
                    onClick={() => setImg(i)}
                    aria-label={im.alt[locale]}
                    aria-pressed={i === img}
                    className={cn("focus-cobalt relative size-16 rounded-[4px] bg-enamel", i === img && "ring-2 ring-cobalt")}
                  >
                    <Image src={asset(im.src)} alt="" fill unoptimized={im.src.endsWith(".svg")} sizes="64px" className="object-contain p-1" />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <p className="text-sm text-steel">
                {product.brand}, {getCategory(product.category).name[locale]}
              </p>
              <h2 id="qv-title" className="display text-[clamp(1.49rem,2.48vw,2.23rem)]">
                {product.name[locale]}
              </h2>
              <p className="text-ink/80">{product.description[locale]}</p>
              <SpecList product={product} locale={locale} dict={dict} />
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <PriceTag product={product} />
                <span className="text-steel">
                  {dict.common.model}: {product.model}
                </span>
              </div>
              <EnquiryActions product={product} size="sm" />
              <Link href={productHref(locale, product)} className="link-draw w-fit font-semibold text-cobalt">
                {dict.common.viewDetails}
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
