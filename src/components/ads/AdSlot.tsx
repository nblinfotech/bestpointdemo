"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { defaultAds } from "@/data/ads";
import { adIsLive, type AdBanner, type AdPlacement } from "@/lib/admin/storage";
import { freshSrc, useAdminData } from "@/lib/admin/live";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";
import { asset } from "@/lib/asset";

const themes: Record<AdBanner["theme"], { box: string; label: string; text: string; cta: string; glow: string }> = {
  navy: { box: "bg-[#0e1430] text-white", label: "bg-white/10 text-[#ffd31a]", text: "text-white/75", cta: "bg-[#ffd31a] text-[#0e1430] hover:bg-[#ffe066]", glow: "rgb(36 64 240 / 0.55)" },
  cobalt: { box: "bg-[#2440f0] text-white", label: "bg-white/15 text-white", text: "text-white/80", cta: "bg-[#ffd31a] text-[#0e1430] hover:bg-[#ffe066]", glow: "rgb(255 255 255 / 0.25)" },
  yellow: { box: "bg-[#ffd31a] text-[#0e1430]", label: "bg-[#0e1430] text-[#ffd31a]", text: "text-[#0e1430]/75", cta: "bg-[#0e1430] text-white hover:bg-[#1529b8]", glow: "rgb(255 255 255 / 0.6)" },
  light: { box: "bg-white text-[#0e1430] ring-1 ring-[#0e1430]/10", label: "bg-[#eef1ff] text-[#2440f0]", text: "text-[#0e1430]/70", cta: "bg-[#2440f0] text-white hover:bg-[#1529b8]", glow: "rgb(36 64 240 / 0.18)" },
};

/** Advert banners for one place on the site, set in the admin panel. Several rotate. */
export function AdSlot({ placement, className }: { placement: AdPlacement; className?: string }) {
  const data = useAdminData();
  const ads = (data?.ads ?? defaultAds).filter((a) => a.placement === placement && adIsLive(a));
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const reduced = useReducedMotion();
  const n = ads.length;
  const index = n ? i % n : 0;

  useEffect(() => {
    if (n < 2 || hold || reduced) return;
    const t = window.setTimeout(() => setI((v) => v + 1), 6500);
    return () => window.clearTimeout(t);
  }, [n, hold, reduced, i]);

  if (!n) return null;
  const ad = ads[index];

  return (
    <section data-theme="light" aria-label="Offers" className={cn("shell py-8 md:py-12", className)} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={ad.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
            {ad.style === "image" && ad.image ? <ImageAd ad={ad} /> : <DesignedAd ad={ad} />}
          </motion.div>
        </AnimatePresence>
        {n > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {ads.map((a, k) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setI(k)}
                aria-label={`${k + 1} / ${n}`}
                aria-current={k === index}
                className={cn("h-2 rounded-full transition-all", k === index ? "w-7 bg-cobalt" : "w-2 bg-ink/25 hover:bg-ink/45")}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function useHref(link: string) {
  const { locale } = useLocale();
  if (!link) return null;
  if (link.startsWith("/")) return { href: `/${locale}${link === "/" ? "" : link}`, external: false };
  if (/^https?:\/\//.test(link)) return { href: link, external: true };
  return null;
}

function AdLink({ link, className, children, label }: { link: string; className?: string; children: React.ReactNode; label?: string }) {
  const h = useHref(link);
  if (!h) return <div className={className}>{children}</div>;
  return h.external ? (
    <a href={h.href} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
      {children}
    </a>
  ) : (
    <Link href={h.href} className={className} aria-label={label}>
      {children}
    </Link>
  );
}

function DesignedAd({ ad }: { ad: AdBanner }) {
  const { locale } = useLocale();
  const reduced = useReducedMotion();
  const t = themes[ad.theme];
  const pick = (b: AdBanner["title"]) => (locale === "ar" && b.ar.trim() ? b.ar : b.en);
  return (
    <AdLink link={ad.link} className={cn("group relative grid overflow-hidden rounded-[28px] md:grid-cols-[1.15fr_1fr]", t.box)}>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 end-0 w-2/3" style={{ background: `radial-gradient(ellipse at 60% 55%, ${t.glow}, transparent 65%)` }} />
      <div className="relative flex flex-col items-start justify-center gap-3 p-7 md:p-12">
        {pick(ad.label) && <span className={cn("rounded-full px-3 py-1 text-[0.8rem] font-semibold", t.label)}>{pick(ad.label)}</span>}
        <p className="display text-[clamp(1.6rem,3.2vw,2.8rem)] leading-[1.05]">{pick(ad.title)}</p>
        {pick(ad.text) && <p className={cn("max-w-[44ch] text-[1rem] md:text-[1.06rem]", t.text)}>{pick(ad.text)}</p>}
        {pick(ad.cta) && (
          <span className={cn("btn press mt-2 gap-2 transition-colors", t.cta)}>
            {pick(ad.cta)}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
          </span>
        )}
      </div>
      {ad.image && (
        <div className="relative h-56 md:h-auto md:min-h-[18rem]">
          <motion.div
            className="absolute inset-4 md:inset-6"
            animate={reduced ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(freshSrc(ad.image))} alt="" className="size-full object-contain transition-transform duration-700 group-hover:scale-[1.04]" />
          </motion.div>
        </div>
      )}
    </AdLink>
  );
}

function ImageAd({ ad }: { ad: AdBanner }) {
  const { locale } = useLocale();
  const alt = (locale === "ar" && ad.title.ar.trim() ? ad.title.ar : ad.title.en) || "Offer";
  return (
    <AdLink link={ad.link} label={alt} className="block overflow-hidden rounded-[24px] shadow-[0_20px_50px_-30px_rgb(7_11_31/0.5)]">
      <picture>
        {ad.mobileImage && <source media="(max-width: 767px)" srcSet={asset(ad.mobileImage)} />}
        <img src={asset(freshSrc(ad.image))} alt={alt} className="block h-auto w-full transition-transform duration-700 hover:scale-[1.01]" />
      </picture>
    </AdLink>
  );
}
