"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { renderSrc } from "@/data/catalog";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { asset } from "@/lib/asset";

/**
 * A camera seen through a viewfinder: the frame corners close in, the focus
 * box locks on, a shutter flash fires and the REC light starts blinking.
 */
export function CamerasHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const reduced = useReducedMotion();
  const corners = [
    "start-0 top-0 border-s-2 border-t-2",
    "end-0 top-0 border-e-2 border-t-2",
    "start-0 bottom-0 border-s-2 border-b-2",
    "end-0 bottom-0 border-e-2 border-b-2",
  ];

  return (
    <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+3rem)] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_45%,rgb(36_64_240/0.35),transparent_60%)]" />
      <div className="shell relative grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,34rem)]">
        <div>
          <p className="tabular text-sm text-white/65">
            {count} {dict.common.products}
          </p>
          <h1 className="display display-xl mt-3">{dict.categories.cameras.title}</h1>
          <p className="lede mt-5 max-w-[44ch] text-white/80">{dict.categories.cameras.intro}</p>
        </div>

        <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[34rem]">
          {/* Viewfinder frame */}
          {corners.map((c, i) => (
            <motion.span
              key={c}
              className={`absolute size-10 border-signal ${c}`}
              initial={reduced ? false : { scale: 1.25, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.1 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
            />
          ))}

          <motion.div
            className="absolute inset-[8%]"
            initial={reduced ? false : { scale: 0.92, opacity: 0, filter: "blur(10px)" }}
            animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image src={asset(renderSrc("sony-alpha-7-iv"))} alt="" fill unoptimized priority className="object-contain" />
          </motion.div>

          {/* Focus box locks onto the lens */}
          <motion.span
            className="absolute left-[31%] top-[36%] size-[33%] rounded-[6px] border-2"
            initial={reduced ? false : { scale: 1.6, opacity: 0, borderColor: "#ffffff" }}
            animate={{ scale: 1, opacity: 1, borderColor: "#3DCB73" }}
            transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 1, ease: "easeOut" }}
          />

          {/* Shutter flash */}
          {!reduced && (
            <motion.span
              className="absolute inset-0 rounded-[4px] bg-white"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.35, delay: 1.6, times: [0, 0.15, 1] }}
            />
          )}

          {/* Viewfinder readouts */}
          <div dir="ltr" className="tabular absolute inset-x-4 top-3 flex items-center justify-between text-xs font-semibold tracking-wide text-white/80">
            <span className="flex items-center gap-1.5">
              <motion.span
                className="size-2.5 rounded-full bg-[#E5484D]"
                animate={reduced ? { opacity: 1 } : { opacity: [1, 0.15, 1] }}
                transition={reduced ? { duration: 0 } : { duration: 1.2, repeat: Infinity, delay: 1.9 }}
              />
              REC
            </span>
            <span>4K 60</span>
          </div>
          <div dir="ltr" className="tabular absolute inset-x-4 bottom-3 flex items-center justify-between text-xs font-semibold tracking-wide text-white/70">
            <span>ISO 400</span>
            <span>f/2.8</span>
            <span>1/250</span>
          </div>
        </div>
      </div>
    </section>
  );
}
