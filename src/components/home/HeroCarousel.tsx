"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { generalEnquiryMessage, whatsappLink } from "@/config/site";
import { renderSrc } from "@/data/catalog";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";
import { heroSlides } from "@/lib/content/slides";

const DURATION = 5000;

/**
 * Visual set-up for each slide; the words live in the dictionary. Colours use
 * the theme tokens, so the carousel is light in light mode and navy in dark.
 */
const looks = [
  {
    href: "/assemble-your-pc",
    bg: "bg-enamel",
    glow: "rgb(36 64 240 / 0.55)",
    main: "best-point-custom-gaming-pc",
    side: "samsung-odyssey-g5-27",
  },
  {
    href: "/gaming",
    bg: "bg-plinth",
    glow: "rgb(63 208 255 / 0.35)",
    main: "asus-rog-strix-g16",
    side: "lenovo-legion-tower-5",
  },
  {
    href: "/laptops",
    bg: "bg-enamel",
    glow: "rgb(255 211 26 / 0.3)",
    main: "dell-inspiron-15",
    side: "hp-all-in-one-24",
  },
  {
    href: "/products",
    bg: "bg-plinth",
    glow: "rgb(36 64 240 / 0.45)",
    main: "hp-proliant-tower-server",
    side: "pozer-pos-terminal",
  },
] as const;

export function HeroCarousel() {
  const { locale, dict } = useLocale();
  const reduced = useReducedMotion();
  const slides = dict.home.slides;
  const [index, setIndex] = useState(0);
  const [dirn, setDirn] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const startX = useRef<number | null>(null);
  const rtl = locale === "ar";

  const go = useCallback(
    (next: number, d?: number) => {
      const n = (next + slides.length) % slides.length;
      setDirn(d ?? (n > index ? 1 : -1));
      setIndex(n);
    },
    [index, slides.length],
  );

  const running = playing && !held && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(index + 1, 1), DURATION);
    return () => window.clearTimeout(t);
  }, [running, index, go]);

  const s = slides[index];
  // Slides can be reordered, hidden and relinked in the admin panel; each keeps its own look.
  const meta = heroSlides[index] ?? { look: index % looks.length, href: looks[index % looks.length].href };
  const look = looks[meta.look] ?? looks[0];
  const href = /^https?:\/\//.test(meta.href) ? meta.href : `/${locale}${meta.href.startsWith("/") ? meta.href : `/${meta.href}`}`;
  const x = (d: number) => (reduced ? 0 : 40 * d * (rtl ? -1 : 1));
  /** Text lines arrive one after another on every slide. */
  const line = (k: number) => ({
    initial: reduced ? false : { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay: 0.08 + k * 0.07, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <section
      data-theme="light"
      aria-roledescription="carousel"
      aria-label={dict.home.carouselLabel}
      className={cn("relative isolate flex min-h-[100svh] flex-col overflow-hidden text-ink transition-colors duration-700", look.bg)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHeld(false)}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = (e.clientX - startX.current) * (rtl ? -1 : 1);
        startX.current = null;
        if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        const fwd = rtl ? "ArrowLeft" : "ArrowRight";
        const back = rtl ? "ArrowRight" : "ArrowLeft";
        if (e.key === fwd) go(index + 1, 1);
        if (e.key === back) go(index - 1, -1);
      }}
    >
      <h1 className="sr-only">{dict.home.heroTitle}</h1>
      <div
        aria-hidden
        className="pointer-events-none absolute -end-[15%] top-[5%] -z-10 size-[80vw] max-w-[60rem] rounded-full transition-[background] duration-700"
        style={{ background: `radial-gradient(circle, ${look.glow}, transparent 65%)` }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-px bg-[linear-gradient(90deg,#2440f0,#3fd0ff,#ffd31a)]" />

      <div className="shell relative flex flex-1 items-center pt-[calc(var(--header-h)+1.5rem)]">
        <AnimatePresence mode="wait" custom={dirn} initial={false}>
          <motion.div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${dict.home.slideLabel} ${index + 1} / ${slides.length}: ${s.eyebrow}`}
            className="grid w-full items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12"
            initial={{ opacity: 0, x: x(dirn) }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: x(-dirn) }}
            transition={{ duration: reduced ? 0.2 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative z-10 max-lg:order-2">
              <motion.p {...line(0)} className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.14em] text-cobalt">
                <span className="tabular">{String(index + 1).padStart(2, "0")}</span>
                <span className="h-px w-8 bg-cobalt/60" aria-hidden />
                <span>{s.eyebrow}</span>
              </motion.p>
              <motion.h2 {...line(1)} className="display mt-4 max-w-[14ch] text-[clamp(2.4rem,6.2vw,5.75rem)] rtl:text-[clamp(2.2rem,5.4vw,5rem)]">{s.title}</motion.h2>
              <motion.p {...line(2)} className="lede mt-5 max-w-[42ch] text-ink/75">{s.text}</motion.p>
              <motion.div {...line(3)} className="mt-8 flex flex-wrap gap-2">
                <Link href={href} className="btn btn-signal">
                  {s.cta}
                </Link>
                <a
                  href={whatsappLink(generalEnquiryMessage(locale, index === 0 ? dict.builder.title : s.eyebrow), index === 0 ? "pc" : "general")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-line"
                >
                  <WhatsAppIcon className="size-5" />
                  <span>{dict.home.heroWhatsapp}</span>
                </a>
              </motion.div>
            </div>
            <div aria-hidden className="relative mx-auto aspect-[5/4] w-full max-w-[40rem] max-lg:order-1 max-lg:max-w-[19rem] max-sm:aspect-[16/11]">
              <motion.div
                className="absolute inset-y-0 end-0 w-[78%]"
                initial={{ scale: reduced ? 1 : 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image src={renderSrc(look.main)} alt="" fill unoptimized priority={index === 0} className="object-contain" sizes="(min-width: 1024px) 40vw, 80vw" />
              </motion.div>
              <motion.div
                className="absolute bottom-0 start-0 w-[48%]"
                initial={{ y: reduced ? 0 : 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image src={renderSrc(look.side)} alt="" width={1000} height={1000} unoptimized />
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="shell relative z-10 flex items-center gap-4 pb-24 pt-8 md:pb-10">
        <div className="flex flex-1 gap-2">
          {slides.map((sl, i) => (
            <button
              key={sl.eyebrow}
              type="button"
              onClick={() => go(i)}
              aria-label={`${dict.home.slideLabel} ${i + 1}: ${sl.eyebrow}`}
              aria-current={i === index}
              className="group grid min-h-11 flex-1 content-center gap-2 text-start"
            >
              <span className="relative block h-[3px] overflow-hidden rounded-full bg-ink/15">
                <span
                  key={`${index}-${running}`}
                  className={cn(
                    "absolute inset-y-0 start-0 block rounded-full bg-signal",
                    i < index && "w-full",
                    i > index && "w-0",
                    i === index && (running ? "hero-progress" : "w-full"),
                  )}
                  style={i === index && running ? { animationDuration: `${DURATION}ms` } : undefined}
                />
              </span>
              <span className={cn("hidden truncate text-sm transition-colors md:block", i === index ? "text-ink" : "text-ink/55 group-hover:text-ink/85")}>
                {sl.eyebrow}
              </span>
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? dict.home.pause : dict.home.play}
            className="press grid size-11 place-items-center rounded-full bg-ink/[0.07] hover:bg-ink/[0.13]"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => go(index - 1, -1)}
            aria-label={dict.home.previousSlide}
            className="press grid size-11 place-items-center rounded-full bg-ink/[0.07] hover:bg-ink/[0.13]"
          >
            <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1, 1)}
            aria-label={dict.home.nextSlide}
            className="grid size-11 place-items-center rounded-full bg-signal text-ink hover:bg-signal-light"
          >
            <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
