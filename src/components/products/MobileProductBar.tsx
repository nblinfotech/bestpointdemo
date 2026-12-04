"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { Product } from "@/data/types";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { AddToCart } from "@/components/cart/CartButtons";
import { productWhatsappHref } from "./EnquiryActions";

/** Phone-only action bar that floats above the tab bar once you scroll. */
export function MobileProductBar({ product }: { product: Product }) {
  const { locale, dict } = useLocale();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 420);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-3 z-[58] md:hidden"
          style={{ bottom: "calc(4.6rem + env(safe-area-inset-bottom))" }}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        >
          <div className="app-surface flex items-center gap-2 rounded-[20px] bg-enamel/95 p-2 ps-4 text-ink shadow-[0_18px_40px_-14px_rgb(7_11_31/0.6)] ring-1 ring-[var(--line)] backdrop-blur-xl">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-steel">{product.brand}</p>
              <p className="truncate font-semibold leading-tight">{product.name[locale]}</p>
            </div>
            <AddToCart product={product} className="min-h-11 px-4 text-[0.92rem]" />
            <a
              href={productWhatsappHref(locale, product)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${dict.common.enquireWhatsapp}: ${product.brand} ${product.name[locale]}`}
              className="press grid size-11 shrink-0 place-items-center rounded-[12px] bg-signal text-ink"
            >
              <WhatsAppIcon className="size-5" />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
