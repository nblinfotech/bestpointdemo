"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ShoppingBag } from "lucide-react";
import { primaryImage } from "@/data/catalog";
import type { Product } from "@/data/types";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";
import { useCart } from "./CartProvider";

/** The bag with its count badge; pops when something lands. Visual only. */
export function CartBadgeIcon() {
  const { count, pulse } = useCart();
  return (
    <motion.span
      key={pulse}
      data-cart-target
      initial={pulse ? { scale: 1.35, rotate: -8 } : false}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 14 }}
      className="relative grid place-items-center"
    >
      <ShoppingBag className="size-[1.35rem]" aria-hidden />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 20 }}
            className="tabular absolute -end-2.5 -top-2 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-signal px-1 text-[0.68rem] font-bold leading-none text-ink"
          >
            {count > 99 ? "99+" : count}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}

/** Header cart button. */
export function CartIcon({ className }: { className?: string }) {
  const { dict } = useLocale();
  const { count, setOpen } = useCart();
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`${dict.nav.cart} (${count})`} className={cn("press relative grid place-items-center", className)}>
      <CartBadgeIcon />
    </button>
  );
}

/**
 * Add a product to the cart. The label morphs to a tick for a moment and a
 * chip flies to the cart icon.
 */
export function AddToCart({
  product,
  variant = "button",
  tone = "ink",
  className,
}: {
  product: Product;
  variant?: "button" | "icon";
  /** "light" for use on navy panels. */
  tone?: "ink" | "light";
  className?: string;
}) {
  const { locale, dict } = useLocale();
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1400);
    return () => window.clearTimeout(t);
  }, [done]);

  const onClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    add(
      {
        key: `p:${product.slug}`,
        kind: "product",
        slug: product.slug,
        image: primaryImage(product).src,
        line: product.render.kind === "gaming-pc" ? "pc" : "general",
      },
      e.currentTarget,
    );
    setDone(true);
  };

  const label = `${dict.cart.add}: ${product.brand} ${product.name[locale]}`;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={dict.cart.add}
        className={cn(
          "press grid size-11 shrink-0 place-items-center rounded-[10px] transition-colors duration-300",
          done ? "bg-[#2fbf71] text-white" : "bg-ink text-enamel hover:bg-cobalt",
          className,
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={done ? "done" : "add"}
            initial={{ scale: 0.5, opacity: 0, rotate: done ? -45 : 0 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {done ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
          </motion.span>
        </AnimatePresence>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "btn press relative overflow-hidden transition-colors duration-300",
        done ? "bg-[#2fbf71] text-white" : tone === "light" ? "bg-enamel text-ink hover:bg-white" : "btn-ink",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? "done" : "add"}
          className="flex items-center gap-2"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {done ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
          <span>{done ? dict.cart.added : dict.cart.add}</span>
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
