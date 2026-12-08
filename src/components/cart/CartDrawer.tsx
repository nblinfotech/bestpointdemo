"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react";
import { Cpu, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { getProduct, primaryImage } from "@/data/catalog";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { getLenis } from "@/components/motion/SmoothScroll";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { useCart, type CartItem } from "./CartProvider";
import { asset } from "@/lib/asset";

/**
 * Cart drawer: a side panel on larger screens and a draggable bottom sheet
 * on phones. Sends the whole cart as one WhatsApp enquiry.
 */
export function CartDrawer() {
  const { locale, dict } = useLocale();
  const c = dict.cart;
  const { items, count, open, setOpen, setQty, remove, clear } = useCart();
  const [notes, setNotes] = useState("");
  const phone = useMediaQuery("(max-width: 767px)");
  const panel = useRef<HTMLDivElement>(null);
  const notesId = useId();
  const drag = useDragControls();

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    getLenis()?.stop();
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("button")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      getLenis()?.start();
      prev?.focus?.();
    };
  }, [open, setOpen]);

  const nameOf = (i: CartItem) => {
    if (i.kind === "build") return i.name ?? c.build;
    const p = i.slug ? getProduct(i.slug) : undefined;
    return p ? `${p.brand} ${p.name[locale]}` : (i.name ?? "");
  };
  const metaOf = (i: CartItem) => (i.kind === "product" && i.slug ? getProduct(i.slug)?.model : undefined);

  const message = [
    c.greeting,
    "",
    ...items.flatMap((i) => {
      const model = metaOf(i);
      const head = `• ${i.qty} × ${nameOf(i)}${model ? ` (${model})` : ""}`;
      return i.details?.length ? [head, ...i.details.map((d) => `   – ${d}`)] : [head];
    }),
    ...(notes.trim() ? ["", notes.trim()] : []),
    "",
    c.closing,
  ].join("\n");
  const line = items.length > 0 && items.every((i) => i.line === "pc") ? "pc" : "general";

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-end justify-end bg-[rgb(7_11_31/0.55)] backdrop-blur-[2px] md:items-stretch"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={c.title}
            data-lenis-prevent
            className="app-surface flex max-h-[88svh] w-full flex-col overflow-hidden rounded-t-[26px] bg-enamel text-ink shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.5)] md:h-full md:max-h-none md:w-[28rem] md:rounded-none md:rounded-s-[26px]"
            initial={phone ? { y: "100%" } : { x: locale === "ar" ? "-100%" : "100%" }}
            animate={phone ? { y: 0 } : { x: 0 }}
            exit={phone ? { y: "100%" } : { x: locale === "ar" ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag={phone ? "y" : false}
            dragListener={false}
            dragControls={drag}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={onDragEnd}
          >
            <div onPointerDown={(e) => phone && drag.start(e)} className="shrink-0 touch-none md:touch-auto">
            {phone && <span aria-hidden className="mx-auto mt-2.5 block h-1.5 w-11 rounded-full bg-ink/20" />}
            <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4 md:pt-6">
              <h2 className="display text-[1.6rem]">
                {c.title}
                {count > 0 && <span className="tabular ms-2 align-middle text-base font-medium text-steel">({count})</span>}
              </h2>
              <button type="button" onClick={() => setOpen(false)} aria-label={c.close} className="press grid size-11 place-items-center rounded-full bg-plinth hover:bg-mist">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            </div>

            {items.length === 0 ? (
              <div className="grid flex-1 place-items-center px-6 pb-10 pt-6 text-center">
                <div className="grid justify-items-center gap-3">
                  <motion.span
                    initial={{ scale: 0.8, rotate: -6 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 12 }}
                    className="grid size-20 place-items-center rounded-full bg-plinth text-cobalt"
                  >
                    <ShoppingBag className="size-9" aria-hidden />
                  </motion.span>
                  <p className="display mt-2 text-[1.3rem]">{c.empty}</p>
                  <p className="max-w-[32ch] text-ink/70">{c.emptyText}</p>
                  <Link href={`/${locale}/products`} onClick={() => setOpen(false)} className="btn btn-ink mt-3">
                    {c.browse}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto overscroll-contain px-5">
                  <AnimatePresence initial={false}>
                    {items.map((i) => {
                      const img = i.kind === "product" && i.slug ? getProduct(i.slug) : undefined;
                      const src = img ? primaryImage(img).src : i.image;
                      return (
                        <motion.li
                          key={i.key}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0, x: 40 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="flex gap-3 border-b border-[var(--line)] py-3.5">
                            <span className="tile relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-plinth">
                              {src ? (
                                <Image src={asset(src)} alt="" fill unoptimized sizes="5rem" className="object-contain p-1.5" />
                              ) : (
                                <Cpu className="size-8 text-cobalt" aria-hidden />
                              )}
                            </span>
                            <div className="grid min-w-0 flex-1 content-between gap-2">
                              <div>
                                <p className="font-semibold leading-snug">
                                  <bdi>{nameOf(i)}</bdi>
                                </p>
                                {metaOf(i) && <p className="text-xs text-steel">{metaOf(i)}</p>}
                                {i.details && (
                                  <p className="mt-1 line-clamp-2 text-xs text-ink/65">
                                    <bdi>{i.details.join(" · ")}</bdi>
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center rounded-full bg-plinth p-1">
                                  <button type="button" onClick={() => setQty(i.key, i.qty - 1)} aria-label={c.decrease} className="press grid size-8 place-items-center rounded-full hover:bg-mist">
                                    <Minus className="size-4" aria-hidden />
                                  </button>
                                  <span className="tabular w-8 text-center font-semibold" aria-live="polite">
                                    {i.qty}
                                  </span>
                                  <button type="button" onClick={() => setQty(i.key, i.qty + 1)} aria-label={c.increase} className="press grid size-8 place-items-center rounded-full hover:bg-mist">
                                    <Plus className="size-4" aria-hidden />
                                  </button>
                                </div>
                                <button type="button" onClick={() => remove(i.key)} aria-label={`${c.remove}: ${nameOf(i)}`} className="press grid size-9 place-items-center rounded-full text-steel hover:bg-plinth hover:text-ink">
                                  <Trash2 className="size-4" aria-hidden />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                  <li className="py-4">
                    <label htmlFor={notesId} className="text-sm font-semibold">
                      {c.notes}
                    </label>
                    <textarea
                      id={notesId}
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={c.notesPlaceholder}
                      className="mt-2 w-full rounded-[14px] bg-plinth p-3 text-sm outline-none placeholder:text-steel focus-visible:outline-2 focus-visible:outline-cobalt"
                    />
                  </li>
                </ul>
                <div className="grid gap-2 border-t border-[var(--line)] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
                  <a
                    href={whatsappLink(message, line)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-signal press w-full justify-center"
                  >
                    <WhatsAppIcon className="size-5" />
                    {c.send}
                  </a>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-steel">{c.paymentNote}</p>
                    <button type="button" onClick={clear} className={cn("shrink-0 text-sm font-semibold text-steel hover:text-ink")}>
                      {c.clear}
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
