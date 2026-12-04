"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { House, Menu, Store } from "lucide-react";
import { whatsappLink, generalEnquiryMessage } from "@/config/site";
import { openMenu } from "@/lib/events";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { CartBadgeIcon } from "@/components/cart/CartButtons";
import { useCart } from "@/components/cart/CartProvider";
import { cn } from "@/lib/cn";
import { useLocale } from "./LocaleProvider";

function Indicator({ on }: { on: boolean }) {
  return on ? (
    <motion.span layoutId="dock-dot" className="absolute top-0 h-[3px] w-7 rounded-full bg-signal" transition={{ type: "spring", stiffness: 500, damping: 36 }} />
  ) : null;
}

/**
 * Phone tab bar, like a native app: Home, Shop, WhatsApp (raised), Cart and
 * Menu, with a sliding indicator under the active tab.
 */
export function MobileDock() {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const { open: cartOpen, setOpen, count } = useCart();
  const home = pathname === `/${locale}`;
  const shop = pathname.startsWith(`/${locale}/products`);
  const tab = "relative flex flex-1 flex-col items-center justify-center gap-1 pt-2 pb-1.5 text-[0.68rem] font-semibold";

  return (
    <nav
      aria-label="App"
      data-theme="dark"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-white/10 bg-[rgb(10_15_36/0.92)] text-enamel backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-[4.1rem] max-w-lg items-stretch px-1">
        <Link href={`/${locale}`} className={cn(tab, home ? "text-signal" : "text-enamel/70")} aria-current={home ? "page" : undefined}>
          <Indicator on={home} />
          <House className="size-[1.35rem]" aria-hidden />
          {dict.nav.home}
        </Link>
        <Link href={`/${locale}/products`} className={cn(tab, shop ? "text-signal" : "text-enamel/70")} aria-current={shop ? "page" : undefined}>
          <Indicator on={shop} />
          <Store className="size-[1.35rem]" aria-hidden />
          {dict.nav.shop}
        </Link>

        <div className="relative flex flex-1 justify-center">
          <a
            href={whatsappLink(generalEnquiryMessage(locale))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={dict.common.enquireWhatsapp}
            className="press absolute -top-5 grid size-[3.6rem] place-items-center rounded-full bg-signal text-ink shadow-[0_10px_24px_-6px_rgb(255_211_26/0.6)] ring-[5px] ring-[rgb(10_15_36)]"
          >
            <WhatsAppIcon className="size-7" />
          </a>
          <span className="mt-auto pb-1.5 text-[0.68rem] font-semibold text-enamel/70">{dict.nav.whatsapp}</span>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${dict.nav.cart} (${count})`}
          className={cn(tab, cartOpen ? "text-signal" : "text-enamel/70")}
        >
          <Indicator on={cartOpen} />
          <CartBadgeIcon />
          <span aria-hidden>{dict.nav.cart}</span>
        </button>
        <button type="button" onClick={openMenu} className={cn(tab, "text-enamel/70")} aria-haspopup="dialog">
          <Menu className="size-[1.35rem]" aria-hidden />
          {dict.nav.menu}
        </button>
      </div>
    </nav>
  );
}
