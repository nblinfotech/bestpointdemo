"use client";

import type { Product } from "@/data/types";
import { offerPrice } from "@/lib/admin/storage";
import { useLiveProduct } from "@/lib/admin/live";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

/** Price, discount and stock for a product: the admin's values when saved, else the catalogue's. */
export function usePricing(product: Product) {
  const live = useLiveProduct(product.slug);
  const price = live ? live.price : product.price;
  const discount = price !== null ? (live ? live.discount : product.offer ?? 0) : 0;
  return {
    price,
    discount,
    final: price !== null ? offerPrice(price, discount) : null,
    inStock: live ? live.inStock : true,
    visible: live ? live.visible : true,
    live,
  };
}

const aed = (n: number, locale: string) => `AED ${n.toLocaleString(locale === "ar" ? "en-AE" : "en-US")}`;

/**
 * Shows "Enquire for price", a price, or an offer with the old price struck
 * through. `tone="light"` is for navy or cobalt panels.
 */
export function PriceTag({ product, size = "md", tone = "ink", className }: { product: Product; size?: "sm" | "md" | "lg"; tone?: "ink" | "light"; className?: string }) {
  const { locale, dict } = useLocale();
  const { price, discount, final, inStock } = usePricing(product);
  const big = size === "lg" ? "display text-[1.6rem]" : size === "md" ? "text-[1.02rem] font-bold" : "text-sm font-semibold";

  return (
    <div className={cn("flex flex-wrap items-center gap-x-2.5 gap-y-1", className)}>
      {price === null || final === null ? (
        <span className={size === "lg" ? "display text-[1.24rem]" : "text-sm font-semibold"}>{dict.common.enquirePrice}</span>
      ) : discount > 0 ? (
        <>
          <span className={cn("tabular", big)}>
            <span className="sr-only">{dict.common.now} </span>
            <bdi>{aed(final, locale)}</bdi>
          </span>
          <span className={cn("tabular line-through", size === "sm" ? "text-xs" : "text-sm", tone === "light" ? "text-white/70" : "text-steel")}>
            <span className="sr-only">{dict.common.was} </span>
            <bdi>{aed(price, locale)}</bdi>
          </span>
          <OfferPill discount={discount} />
        </>
      ) : (
        <span className={cn("tabular", big)}>
          <bdi>{aed(price, locale)}</bdi>
        </span>
      )}
      {!inStock && <span className={cn("w-full text-xs font-semibold", tone === "light" ? "text-[#ffb4b4]" : "text-[#c62828]")}>{dict.common.outOfStock}</span>}
    </div>
  );
}

export function OfferPill({ discount, className }: { discount: number; className?: string }) {
  const { locale, dict } = useLocale();
  const pct = <bdi dir="ltr">{discount}%</bdi>;
  return (
    <span className={cn("keep-light inline-flex items-center gap-1 rounded-full bg-[#e5484d] px-2 py-0.5 text-[0.72rem] font-bold leading-tight text-white", className)}>
      {locale === "ar" ? (
        <>
          {dict.common.off} {pct}
        </>
      ) : (
        <>
          {pct} {dict.common.off}
        </>
      )}
    </span>
  );
}

/** Offer flag for the corner of a product picture. */
export function OfferBadge({ product, className }: { product: Product; className?: string }) {
  const { discount } = usePricing(product);
  if (discount <= 0) return null;
  return <OfferPill discount={discount} className={cn("px-2.5 py-1 text-[0.78rem] shadow-md", className)} />;
}
