"use client";

import { useEffect, useState } from "react";
import { whatsappLink, generalEnquiryMessage } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";
import { useLocale } from "./LocaleProvider";

/** Desktop floating enquiry tab. Appears after the first screen. */
export function WhatsAppFloat() {
  const { locale, dict } = useLocale();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <a
      href={whatsappLink(generalEnquiryMessage(locale))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dict.common.enquireWhatsapp}
      tabIndex={show ? 0 : -1}
      className={cn(
        "group fixed bottom-6 end-6 z-40 hidden h-14 items-center overflow-hidden rounded-[6px] bg-leaf-deep text-white shadow-[0_16px_36px_-14px_rgb(42_5_36/0.6)] transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] md:flex",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <span className="grid size-14 place-items-center">
        <WhatsAppIcon className="size-6" />
      </span>
      <span className="max-w-0 overflow-hidden whitespace-nowrap font-semibold transition-[max-width,padding] duration-500 ease-[var(--ease-out-expo)] group-hover:max-w-60 group-hover:pe-5 group-focus-visible:max-w-60 group-focus-visible:pe-5">
        {dict.common.enquireWhatsapp}
      </span>
    </a>
  );
}
