"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/config/site";
import type { Dictionary } from "@/lib/i18n";
import { applyContent, type PublicContent } from "@/lib/content/apply";

type Ctx = { locale: Locale; dict: Dictionary; dir: "ltr" | "rtl" };
const LocaleContext = createContext<Ctx | null>(null);

/**
 * Gives every component the language and its wording. It also puts the
 * admin's saved content (rendered into this page by the server) into the
 * shared catalogue and store details in the browser, before any component
 * below it renders, so the browser shows exactly what the server did.
 */
export function LocaleProvider({ locale, dict, content, children }: { locale: Locale; dict: Dictionary; content: PublicContent | null; children: ReactNode }) {
  applyContent(content);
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
