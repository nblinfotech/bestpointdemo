"use client";

import Link from "next/link";
import { openSearch } from "@/lib/events";
import { useLocale } from "@/components/layout/LocaleProvider";

export default function NotFound() {
  const { locale, dict } = useLocale();
  return (
    <section data-theme="light" className="shell flex min-h-[80svh] flex-col justify-center pt-[var(--header-h)]">
      <p className="display text-[clamp(4.96rem,18.6vw,13.64rem)] leading-[0.95] text-cobalt">404</p>
      <h1 className="display display-md mt-6">{dict.notFound.title}</h1>
      <p className="lede mt-4 text-ink/80">{dict.notFound.text}</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link href={`/${locale}/products`} className="btn btn-ink">
          {dict.notFound.back}
        </Link>
        <button type="button" onClick={openSearch} className="btn btn-line text-ink">
          <span>{dict.nav.search}</span>
        </button>
      </div>
    </section>
  );
}
