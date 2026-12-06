"use client";

import Link from "next/link";
import { defaultBrands, defaultBrandsSection } from "@/data/brands";
import type { Brand } from "@/lib/admin/storage";
import { useAdminData } from "@/lib/admin/live";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { useLocale } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

/**
 * The brands the store sells, as a slowly moving logo wall. Set in the admin
 * panel (names, logos, order, on/off); each tile opens that brand's products.
 */
export function BrandsStrip() {
  const { locale } = useLocale();
  const data = useAdminData();
  const reduced = useReducedMotion();
  const section = data?.brandsSection ?? defaultBrandsSection;
  const brands = (data?.brands ?? defaultBrands).filter((b) => b.visible && b.name.trim());
  if (!section.enabled || !brands.length) return null;

  const pick = (b: { en: string; ar: string }) => (locale === "ar" && b.ar.trim() ? b.ar : b.en);
  const still = reduced || brands.length < 6;
  // Two rows that drift in opposite directions; each row is doubled so it loops seamlessly.
  const half = Math.ceil(brands.length / 2);
  const rows = still ? [brands] : [brands.slice(0, half), brands.slice(half).length ? brands.slice(half) : brands];

  return (
    <section aria-labelledby="brands-title" className="overflow-hidden bg-enamel py-16 text-ink md:py-24">
      <div className="shell flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="brands-title" className="display display-lg">
            {pick(section.title)}
          </h2>
          {pick(section.text) && <p className="lede mt-4 text-steel">{pick(section.text)}</p>}
        </div>
        <Link href={`/${locale}/products`} className="font-display font-semibold text-cobalt underline-offset-4 hover:underline">
          {locale === "ar" ? "تصفح كل المنتجات" : "Browse all products"}
        </Link>
      </div>

      {still ? (
        <ul className="shell mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {brands.map((b) => (
            <li key={b.id}>
              <BrandTile brand={b} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="group/brands mt-10 grid gap-3" dir="ltr">
          {rows.map((row, r) => (
            <div key={r} className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
              <ul
                className={cn("flex w-max gap-3 group-hover/brands:[animation-play-state:paused] group-focus-within/brands:[animation-play-state:paused]", r % 2 ? "animate-[brands_60s_linear_infinite_reverse]" : "animate-[brands_60s_linear_infinite]")}
                style={{ animationDuration: `${Math.max(30, row.length * 5)}s` }}
              >
                {[...row, ...row].map((b, i) => (
                  <li key={`${b.id}-${i}`} className="w-44 shrink-0 md:w-52" aria-hidden={i >= row.length || undefined}>
                    <BrandTile brand={b} hidden={i >= row.length} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function BrandTile({ brand, hidden }: { brand: Brand; hidden?: boolean }) {
  const { locale } = useLocale();
  const link = brand.link.trim();
  const external = /^https?:\/\//.test(link);
  const href = !link ? null : external ? link : `/${locale}${link.startsWith("/") ? link : `/${link}`}`;
  const inner = brand.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={brand.logo} alt={brand.name} className="max-h-11 max-w-[72%] object-contain transition-transform duration-300 group-hover:scale-105 md:max-h-12" />
  ) : (
    <span className="font-display text-[1.35rem] font-extrabold uppercase tracking-[0.04em] text-[#0e1430] transition-colors group-hover:text-[#2440f0]">{brand.name}</span>
  );
  const cls = "group grid h-24 place-items-center rounded-[18px] bg-white px-4 text-center shadow-[0_1px_2px_rgb(14_20_48/0.06)] ring-1 ring-[#0e1430]/8 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgb(14_20_48/0.45)] md:h-28";
  if (!href) return <div className={cls}>{inner}</div>;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} tabIndex={hidden ? -1 : undefined} aria-label={brand.name}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls} tabIndex={hidden ? -1 : undefined} aria-label={brand.name}>
      {inner}
    </Link>
  );
}
