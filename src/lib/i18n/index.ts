import type { Locale } from "@/config/site";
import type { Localized } from "@/data/types";
import { ar } from "./ar";
import { en, type Dictionary } from "./en";

export const locales: Locale[] = ["en", "ar"];
export const defaultLocale: Locale = "en";

const dictionaries: Record<Locale, Dictionary> = { en, ar };

export function isLocale(value: string): value is Locale {
  return (locales as string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function dirFor(locale: Locale) {
  return locale === "ar" ? "rtl" : "ltr";
}

export function t(value: string | Localized, locale: Locale) {
  return typeof value === "string" ? value : value[locale];
}

/** Swap the locale segment of a pathname, keeping the rest. */
export function switchLocalePath(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  if (parts[1] && isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}

export type { Dictionary };
