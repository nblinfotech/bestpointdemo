"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { renderSrc } from "@/data/catalog";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { asset } from "@/lib/asset";

/** A drone hovers over the Dubai dusk, drifting gently. */
export function DronesHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const reduced = useReducedMotion();
  return (
    <section
      data-theme="dark"
      data-adaptive
      className="drones-sky relative overflow-hidden pb-16 pt-[calc(var(--header-h)+3rem)] text-white"
    >
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-[radial-gradient(ellipse_at_50%_100%,rgb(255_211_26/0.28),transparent_70%)]" />
      <div className="shell relative grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,34rem)]">
        <div>
          <p className="tabular text-sm text-white/65">
            {count} {dict.common.products}
          </p>
          <h1 className="display display-xl mt-3">{dict.categories.drones.title}</h1>
          <p className="lede mt-5 max-w-[44ch] text-white/80">{dict.categories.drones.intro}</p>
        </div>
        <motion.div
          aria-hidden
          className="relative mx-auto aspect-square w-full max-w-[34rem]"
          initial={reduced ? false : { y: 60, opacity: 0 }}
          animate={reduced ? { opacity: 1 } : { y: [0, -18, 0], opacity: 1 }}
          transition={reduced ? { duration: 0 } : { y: { duration: 4, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.8 } }}
        >
          <Image src={asset(renderSrc("dji-air-3"))} alt="" fill unoptimized priority className="object-contain" />
        </motion.div>
      </div>
    </section>
  );
}
