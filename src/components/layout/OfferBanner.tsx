"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Megaphone, X } from "lucide-react";
import { ADMIN_KEY, subscribeRaw, type Announcement } from "@/lib/admin/storage";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

const toneCls: Record<Announcement["tone"], string> = {
  yellow: "bg-signal text-[#0e1430]",
  blue: "bg-[#2440f0] text-white",
  green: "bg-[#1fa463] text-white",
};

// Read the stored string itself so the snapshot is stable between renders.
const readStored = () => {
  try {
    return localStorage.getItem(ADMIN_KEY);
  } catch {
    return null;
  }
};

/**
 * The offer banner set in the admin panel. In this demo it is stored in the
 * browser, so it shows on the device where the admin switched it on.
 */
export function OfferBanner() {
  const { locale } = useLocale();
  const raw = useSyncExternalStore(subscribeRaw, readStored, () => null);
  const [closed, setClosed] = useState<string | null>(null);

  let a: Announcement | null = null;
  try {
    a = raw ? ((JSON.parse(raw) as { announcement?: Announcement }).announcement ?? null) : null;
  } catch {
    a = null;
  }
  const text = a ? (locale === "ar" && a.text.ar.trim() ? a.text.ar : a.text.en).trim() : "";
  const show = Boolean(a?.enabled && text && closed !== text);
  const href = a?.link?.startsWith("/") ? `/${locale}${a.link === "/" ? "" : a.link}` : null;

  return (
    <AnimatePresence>
      {show && a && (
        <motion.div
          role="status"
          className="fixed inset-x-3 bottom-[calc(5.4rem+env(safe-area-inset-bottom))] z-[57] mx-auto max-w-xl md:bottom-6"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 32, delay: 1 }}
        >
          <div className={cn("flex items-center gap-3 rounded-[16px] py-2 pe-2 ps-4 shadow-[0_18px_40px_-14px_rgb(7_11_31/0.6)]", toneCls[a.tone])}>
            <Megaphone className="size-5 shrink-0" aria-hidden />
            {href ? (
              <Link href={href} className="flex-1 py-1.5 text-[0.95rem] font-semibold underline-offset-2 hover:underline">
                {text}
              </Link>
            ) : (
              <p className="flex-1 py-1.5 text-[0.95rem] font-semibold">{text}</p>
            )}
            <button type="button" onClick={() => setClosed(text)} aria-label={locale === "ar" ? "إغلاق" : "Close"} className="grid size-10 shrink-0 place-items-center rounded-[12px] hover:bg-black/10">
              <X className="size-5" aria-hidden />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
