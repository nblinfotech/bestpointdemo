"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MapPin, Phone, X } from "lucide-react";
import { site, whatsappLink, generalEnquiryMessage } from "@/config/site";
import { categoryHref, getCategories, getProductsByCategory } from "@/data/catalog";
import { OPEN_MENU, openSearch } from "@/lib/events";
import { getLenis } from "@/components/motion/SmoothScroll";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useLocale } from "./LocaleProvider";
import { ThemeToggle } from "./ThemeToggle";
import { asset } from "@/lib/asset";

const cats = getCategories();

/** Full-screen index: the store's signboard, opened like a shutter. */
export function MenuOverlay() {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(0);
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = () => {
      returnFocus.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    window.addEventListener(OPEN_MENU, onOpen);
    return () => window.removeEventListener(OPEN_MENU, onOpen);
  }, []);

  // Close when the route changes.
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) {
      returnFocus.current?.focus?.();
      return;
    }
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a, button");
        const a = f[0];
        const b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          b.focus();
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    };
  }, [open, close]);

  const ease = [0.77, 0, 0.18, 1] as const;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={dict.nav.menu}
          data-lenis-prevent
          data-theme="dark"
          className="fixed inset-0 z-[80] overflow-y-auto bg-cobalt text-enamel"
          initial={reduced ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          animate={reduced ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
          exit={reduced ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: reduced ? 0.01 : 0.75, ease }}
        >
          <div className="shell flex h-[var(--header-h)] items-center justify-between">
            <span className="text-sm text-enamel/75">{dict.nav.store}</span>
            <div className="flex items-center gap-2">
            <ThemeToggle tone="onDark" />
            <button
              type="button"
              onClick={close}
              className="flex h-11 items-center gap-2 rounded-[4px] px-3 font-semibold hover:bg-enamel/10"
            >
              <span>{dict.nav.close}</span>
              <X className="size-5" aria-hidden />
            </button>
            </div>
          </div>

          <div className="shell grid gap-10 pb-28 pt-4 lg:grid-cols-[1.35fr_1fr] lg:gap-16 lg:pb-14">
            <nav aria-label={dict.nav.menuCategories}>
              <h2 className="mb-4 text-sm text-enamel/70">{dict.nav.menuCategories}</h2>
              <ul className="border-t border-enamel/20">
                {cats.map((c, i) => {
                  const count = getProductsByCategory(c.key).length;
                  return (
                    <motion.li
                      key={c.key}
                      className="border-b border-enamel/20"
                      initial={reduced ? false : { opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduced ? 0 : 0.25 + i * 0.045, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={categoryHref(locale, c)}
                        onPointerEnter={() => setHover(i)}
                        onFocus={() => setHover(i)}
                        className="group flex items-baseline justify-between gap-4 py-2.5 sm:py-3"
                      >
                        <span className="display text-[clamp(1.49rem,3.84vw,3.35rem)] transition-[color,transform] duration-300 group-hover:translate-x-3 group-hover:text-signal-light rtl:group-hover:-translate-x-3">
                          {c.name[locale]}
                        </span>
                        <span className="tabular text-sm text-enamel/70">
                          {count} {count === 1 ? dict.common.product : dict.common.products}
                        </span>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-10">
              <div className="relative hidden aspect-square w-full max-w-[30rem] lg:block" aria-hidden>
                <div className="absolute inset-[8%] rounded-full bg-signal" />
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={cats[hover].key}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 0.9, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 1.05, y: -20 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Image src={asset(cats[hover].cover)} alt="" fill unoptimized sizes="30rem" className="object-contain" />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div>
                <h2 className="mb-4 text-sm text-enamel/70">{dict.nav.menuStore}</h2>
                <ul className="grid gap-3 text-lg">
                  <li>
                    <a href={site.phone.href} className="link-draw inline-flex items-center gap-3">
                      <Phone className="size-4" aria-hidden />
                      <span className="ltr-num tabular">{site.phone.display}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={whatsappLink(generalEnquiryMessage(locale))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw inline-flex items-center gap-3"
                    >
                      <WhatsAppIcon className="size-4" />
                      <span className="ltr-num tabular">{site.whatsapp.display}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={site.maps.directions}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-draw inline-flex items-center gap-3"
                    >
                      <MapPin className="size-4" aria-hidden />
                      <span>{dict.nav.store}</span>
                    </a>
                  </li>
                </ul>
                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-enamel/85">
                  <li>
                    <Link className="link-draw" href={`/${locale}/products`}>
                      {dict.nav.allProducts}
                    </Link>
                  </li>
                  <li>
                    <Link className="link-draw" href={`/${locale}/assemble-your-pc`}>
                      {dict.nav.buildPc}
                    </Link>
                  </li>
                  <li>
                    <Link className="link-draw" href={`/${locale}/services`}>
                      {dict.home.servicesTitle}
                    </Link>
                  </li>
                  <li>
                    <Link className="link-draw" href={`/${locale}/about`}>
                      {dict.nav.about}
                    </Link>
                  </li>
                  <li>
                    <Link className="link-draw" href={`/${locale}/contact`}>
                      {dict.nav.contact}
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="link-draw"
                      onClick={() => {
                        close();
                        window.setTimeout(openSearch, 50);
                      }}
                    >
                      {dict.nav.search}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
