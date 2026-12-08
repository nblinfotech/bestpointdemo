"use client";

import Image from "next/image";
import Link from "next/link";
import { renderSrc } from "@/data/catalog";
import { useLocale } from "@/components/layout/LocaleProvider";
import { asset } from "@/lib/asset";

/** A gaming tower with its fans lit, in a dark room with RGB spill. */
export function GamingHero({ count }: { count: number }) {
  const { locale, dict } = useLocale();
  return (
    <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+3rem)] text-white">
      <div aria-hidden className="pointer-events-none absolute -end-[10%] top-[10%] size-[60vw] max-w-[48rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.45),transparent_65%)]" />
      <div aria-hidden className="pointer-events-none absolute bottom-[-20%] start-[30%] size-[40vw] max-w-[32rem] rounded-full bg-[radial-gradient(circle,rgb(255_211_26/0.18),transparent_65%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,#2440f0,#3fd0ff,#ffd31a)]" />
      <div className="shell relative grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,32rem)]">
        <div>
          <p className="tabular text-sm text-white/65">
            {count} {dict.common.products}
          </p>
          <h1 className="display display-xl mt-3">{dict.categories.gaming.title}</h1>
          <p className="lede mt-5 max-w-[44ch] text-white/80">{dict.categories.gaming.intro}</p>
          <Link href={`/${locale}/assemble-your-pc`} className="btn btn-signal mt-8">
            {dict.categories.gaming.configure}
          </Link>
        </div>
        <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[32rem]">
          <Image src={asset(renderSrc("best-point-custom-gaming-pc"))} alt="" fill unoptimized priority className="object-contain" />
          <div className="absolute -bottom-[4%] -start-[18%] w-[70%]">
            <Image src={asset(renderSrc("asus-rog-strix-g16"))} alt="" width={1000} height={1000} unoptimized />
          </div>
        </div>
      </div>
    </section>
  );
}
