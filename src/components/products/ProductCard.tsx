"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Eye, Plus } from "lucide-react";
import { getCategory, hasPhoto, primaryImage, productHref, renderSrc } from "@/data/catalog";
import type { Product } from "@/data/types";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { productWhatsappHref } from "./EnquiryActions";
import { AddToCart } from "@/components/cart/CartButtons";
import { OfferBadge, PriceTag, usePricing } from "./LivePrice";
import { skipOptimise } from "@/lib/admin/live";
import { asset } from "@/lib/asset";

const tint: Record<string, string> = {
  laptops: "bg-[#dfe1ea]",
  printers: "bg-[#dfe1ea]",
  gaming: "bg-[#d9dcf0]",
  drones: "bg-[#dbe4f4]",
  cameras: "bg-[#e4e2ee]",
  servers: "bg-[#dfe1ea]",
  pos: "bg-[#f6ebc4]",
  network: "bg-[#dfe5f8]",
};

export function ProductCard({
  product,
  feature = false,
  onQuickView,
  compared,
  onCompare,
}: {
  product: Product;
  feature?: boolean;
  onQuickView?: (p: Product) => void;
  compared?: boolean;
  onCompare?: (p: Product) => void;
}) {
  const { locale, dict } = useLocale();
  const { live, visible } = usePricing(product);
  const base = primaryImage(product);
  // A cover photo set in the admin panel replaces the catalogue image.
  const cover = live?.images[0];
  const own = Boolean(cover && cover !== base.src);
  // An uploaded photo may be a cut-out or not; show it whole.
  const img = own && cover ? { ...base, src: cover, fit: "contain" as const } : base;
  const hasPhotos = hasPhoto(product) || own;
  const fill = img.fit === "cover";
  const name = !live ? product.name[locale] : live.name[locale] || (live.name.en === product.name.en ? product.name[locale] : live.name.en) || product.name[locale];
  const keyLine = product.keySpecs
    .map((k) => product.specs.find((s) => s.key === k))
    .filter((s) => s !== undefined)
    .map((s) => t(s.value, locale))
    .join(", ");

  if (!visible) return null;

  return (
    <article className={cn("group relative flex flex-col", feature && "lg:col-span-2 lg:row-span-2")}>
      <div className={cn("tile relative overflow-hidden rounded-[14px]", tint[product.category], "aspect-square")}>
        <Link href={productHref(locale, product)} className="absolute inset-0 z-10" aria-label={`${product.brand} ${name}`}>
          <span className="sr-only">{dict.common.viewDetails}</span>
        </Link>
        <Image
          src={asset(img.src)}
          alt={img.alt[locale]}
          fill
          unoptimized={skipOptimise(img.src)}
          sizes={feature ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
          className={cn(
            "transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]",
            fill ? "object-cover" : "object-contain p-[6%]",
            !hasPhotos && "group-hover:opacity-0",
          )}
        />
        {!hasPhotos && (
          <Image
            src={asset(renderSrc(product.slug, "lit"))}
            alt=""
            fill
            unoptimized
            sizes={feature ? "50vw" : "25vw"}
            className="scale-[1.04] object-contain p-[6%] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />
        )}
        <div className="absolute end-2 top-2 z-20 flex gap-1.5 opacity-100 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="focus-cobalt grid size-10 place-items-center rounded-[4px] bg-enamel/90 text-ink hover:bg-ink hover:text-enamel"
              aria-label={`${dict.common.quickView}: ${product.brand} ${product.name[locale]}`}
              title={dict.common.quickView}
            >
              <Eye className="size-[1.1rem]" aria-hidden />
            </button>
          )}
          {onCompare && (
            <button
              type="button"
              onClick={() => onCompare(product)}
              aria-pressed={compared}
              className={cn(
                "focus-cobalt grid size-10 place-items-center rounded-[4px]",
                compared ? "bg-cobalt text-white" : "bg-enamel/90 text-ink hover:bg-ink hover:text-enamel",
              )}
              aria-label={`${dict.listing.compare}: ${product.brand} ${product.name[locale]}`}
              title={dict.listing.compare}
            >
              {compared ? <Check className="size-[1.1rem]" aria-hidden /> : <Plus className="size-[1.1rem]" aria-hidden />}
            </button>
          )}
        </div>
        <OfferBadge product={product} className="absolute start-2 top-2 z-20" />
      </div>

      <div className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          <p className="text-sm text-steel">
            {product.brand}, {getCategory(product.category).name[locale]}
          </p>
          <h3 className={cn("display mt-1", feature ? "text-[clamp(2rem,3.4vw,3.4rem)]" : "text-[clamp(1.4rem,2.2vw,1.75rem)]")}>
            <Link href={productHref(locale, product)} className="hover:text-cobalt">
              {name}
            </Link>
          </h3>
          <p className="tabular mt-1 text-[0.9rem] text-ink/75 sm:text-[0.95rem]">{keyLine}</p>
          <PriceTag product={product} size="sm" className="mt-2" />
        </div>
        <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
          <AddToCart product={product} variant="icon" />
          <a
            href={productWhatsappHref(locale, product)}
            target="_blank"
            rel="noopener noreferrer"
            className="press grid size-11 shrink-0 place-items-center rounded-[10px] bg-signal text-ink"
            aria-label={`${dict.common.enquireWhatsapp}: ${product.brand} ${product.name[locale]}`}
          >
            <WhatsAppIcon className="size-5" />
          </a>
        </div>
      </div>
    </article>
  );
}
