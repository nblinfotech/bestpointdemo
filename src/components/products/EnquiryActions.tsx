"use client";

import { Phone } from "lucide-react";
import { productEnquiryMessage, site, whatsappLink } from "@/config/site";
import type { Product } from "@/data/types";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";
import { AddToCart } from "@/components/cart/CartButtons";

export function productWhatsappHref(locale: "en" | "ar", product: Product) {
  // Gaming and custom PCs go to the PC builds line; everything else to the general line.
  const line = product.render.kind === "gaming-pc" ? "pc" : "general";
  return whatsappLink(productEnquiryMessage(locale, `${product.brand} ${product.name[locale]}`, product.model), line);
}

export function EnquiryActions({
  product,
  tone = "light",
  size = "md",
  showCall = true,
  className,
}: {
  product: Product;
  tone?: "light" | "dark";
  size?: "sm" | "md";
  showCall?: boolean;
  className?: string;
}) {
  const { locale, dict } = useLocale();
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      <AddToCart product={product} tone={tone === "dark" ? "light" : "ink"} className={cn(size === "sm" && "min-h-11 px-4 text-[0.95rem]")} />
      <a
        href={productWhatsappHref(locale, product)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("btn btn-signal", size === "sm" && "min-h-11 px-4 text-[0.95rem]")}
      >
        <WhatsAppIcon className="size-5" />
        <span>{dict.common.enquireWhatsapp}</span>
      </a>
      {showCall && (
        <a
          href={site.phone.href}
          className={cn(
            "btn btn-line",
            tone === "dark" ? "text-enamel on-dark" : "text-ink",
            size === "sm" && "min-h-11 px-4 text-[0.95rem]",
          )}
        >
          <Phone className="size-4" aria-hidden />
          <span>{dict.common.callStore}</span>
        </a>
      )}
    </div>
  );
}
