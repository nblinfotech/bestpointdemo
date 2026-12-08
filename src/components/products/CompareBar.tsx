"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { primaryImage, productHref } from "@/data/catalog";
import type { Product, SpecKey } from "@/data/types";
import { t } from "@/lib/i18n";
import { getLenis } from "@/components/motion/SmoothScroll";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { productWhatsappHref } from "./EnquiryActions";
import { asset } from "@/lib/asset";

/** Tray of up to three products, opening into a side-by-side table. */
export function CompareBar({ items, onRemove, onClear }: { items: Product[]; onRemove: (p: Product) => void; onClear: () => void }) {
  const { locale, dict } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const keys = Array.from(new Set(items.flatMap((p) => p.specs.map((s) => s.key)))) as SpecKey[];

  return (
    <>
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            data-theme="dark"
            className="fixed inset-x-3 bottom-[5.5rem] z-[55] mx-auto flex max-w-3xl items-center gap-3 rounded-[6px] bg-ink p-2.5 text-enamel shadow-[0_20px_50px_-15px_rgb(7_11_31/0.7)] md:bottom-6"
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 160 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className="flex gap-2">
              {items.map((p) => (
                <li key={p.slug} className="relative size-12 rounded-[4px] bg-enamel/10">
                  <Image src={asset(primaryImage(p).src)} alt={`${p.brand} ${p.name[locale]}`} fill unoptimized sizes="48px" className="object-contain p-1" />
                </li>
              ))}
            </ul>
            <p className="hidden flex-1 text-sm text-enamel/70 sm:block">{dict.listing.compareHint}</p>
            <div className="ms-auto flex gap-1.5">
              <button type="button" onClick={onClear} className="min-h-11 rounded-[4px] px-3 text-sm text-enamel/80 hover:bg-enamel/10">
                {dict.listing.compareClear}
              </button>
              <button type="button" disabled={items.length < 2} onClick={() => setOpen(true)} className="btn btn-signal min-h-11 disabled:opacity-50">
                {dict.listing.compare} ({items.length})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[86] bg-[rgb(7_11_31/0.6)] md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="compare-title"
              data-lenis-prevent
              className="mx-auto h-full max-w-6xl overflow-auto bg-enamel md:h-auto md:max-h-full md:rounded-[6px]"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between bg-enamel p-5">
                <h2 id="compare-title" className="display display-sm">
                  {dict.listing.compareTitle}
                </h2>
                <button type="button" autoFocus onClick={() => setOpen(false)} aria-label={dict.common.close} className="grid size-11 place-items-center rounded-[4px] hover:bg-plinth">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <div className="overflow-x-auto px-5 pb-8">
                <table className="w-full min-w-[40rem] border-collapse text-start">
                  <thead>
                    <tr>
                      <th className="w-40" />
                      {items.map((p) => (
                        <th key={p.slug} scope="col" className="p-3 align-top font-normal">
                          <div className="relative aspect-square rounded-[4px] bg-plinth">
                            <Image src={asset(primaryImage(p).src)} alt="" fill unoptimized sizes="15rem" className="object-contain p-4" />
                          </div>
                          <p className="mt-3 text-start text-sm text-steel">{p.brand}</p>
                          <Link href={productHref(locale, p)} className="display block text-start text-[0.99rem] hover:text-cobalt">
                            {p.name[locale]}
                          </Link>
                          <div className="mt-3 flex gap-2">
                            <a href={productWhatsappHref(locale, p)} target="_blank" rel="noopener noreferrer" className="btn btn-signal min-h-10 px-3 text-sm">
                              <WhatsAppIcon className="size-4" />
                              {dict.nav.whatsapp}
                            </a>
                            <button type="button" onClick={() => onRemove(p)} className="min-h-10 rounded-[4px] px-3 text-sm hover:bg-plinth">
                              {dict.listing.remove}
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((k) => (
                      <tr key={k} className="border-t border-[var(--line)]">
                        <th scope="row" className="p-3 text-start text-sm font-normal text-steel">
                          {dict.specs[k]}
                        </th>
                        {items.map((p) => {
                          const s = p.specs.find((x) => x.key === k);
                          return (
                            <td key={p.slug} className="tabular p-3 font-medium">
                              {s ? t(s.value, locale) : "–"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
