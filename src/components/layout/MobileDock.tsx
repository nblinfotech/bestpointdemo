"use client";

import { Menu, Phone, Search } from "lucide-react";
import { site, whatsappLink, generalEnquiryMessage } from "@/config/site";
import { openMenu, openSearch } from "@/lib/events";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useLocale } from "./LocaleProvider";

/** Thumb-reach dock for phones: search, call, WhatsApp, menu. */
export function MobileDock() {
  const { locale, dict } = useLocale();
  const item = "flex flex-1 flex-col items-center justify-center gap-1 text-[0.72rem] font-medium min-h-14";
  return (
    <nav
      aria-label="Quick actions"
      className="fixed inset-x-3 bottom-3 z-[60] flex overflow-hidden rounded-[6px] bg-ink text-enamel shadow-[0_18px_40px_-12px_rgb(42_5_36/0.55)] md:hidden"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <button type="button" onClick={openSearch} className={item}>
        <Search className="size-5" aria-hidden />
        {dict.nav.search}
      </button>
      <a href={site.mobile.href} className={item}>
        <Phone className="size-5" aria-hidden />
        {dict.nav.call}
      </a>
      <a
        href={whatsappLink(generalEnquiryMessage(locale))}
        target="_blank"
        rel="noopener noreferrer"
        className={`${item} bg-leaf-deep text-white`}
      >
        <WhatsAppIcon className="size-5" />
        {dict.nav.whatsapp}
      </a>
      <button type="button" onClick={openMenu} className={item} aria-haspopup="dialog">
        <Menu className="size-5" aria-hidden />
        {dict.nav.menu}
      </button>
    </nav>
  );
}
