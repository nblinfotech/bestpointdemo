"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/config/site";
import type { Dictionary } from "@/lib/i18n";

type Ctx = { locale: Locale; dict: Dictionary; dir: "ltr" | "rtl" };
const LocaleContext = createContext<Ctx | null>(null);

export function LocaleProvider({ locale, dict, children }: { locale: Locale; dict: Dictionary; children: ReactNode }) {
  return (
    <LocaleContext.Provider value={{ locale, dict, dir: locale === "ar" ? "rtl" : "ltr" }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider");
  return ctx;
}
