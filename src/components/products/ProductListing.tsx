"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { getAllProducts, getBrands, getCategories } from "@/data/catalog";
import type { CategoryKey, Product } from "@/data/types";
import { searchProducts } from "@/lib/search";
import { whatsappLink } from "@/config/site";
import { cn } from "@/lib/cn";
import { useLocale } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { ProductCard } from "./ProductCard";
import { QuickView } from "./QuickView";
import { CompareBar } from "./CompareBar";

type SortKey = "featured" | "newest" | "nameAsc" | "nameDesc" | "brand";
const sorts: SortKey[] = ["featured", "newest", "nameAsc", "nameDesc", "brand"];

/**
 * Filterable showroom. State lives in the URL (?q=&category=&brand=&sort=)
 * so results can be shared and the back button works.
 */
export function ProductListing({ scope, editorial = true }: { scope?: CategoryKey[]; editorial?: boolean }) {
  const { locale, dict } = useLocale();
  const reduced = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const base = useMemo(() => {
    const all = getAllProducts();
    return scope ? all.filter((p) => scope.includes(p.category)) : all;
  }, [scope]);
  const availableCats = getCategories().filter((c) => base.some((p) => p.category === c.key));
  const brands = getBrands(base);

  const q = params.get("q") ?? "";
  const catParam = params.get("category") ?? "";
  const brandParam = params.get("brand") ?? "";
  const cats = useMemo(() => catParam.split(",").filter(Boolean) as CategoryKey[], [catParam]);
  const selBrands = useMemo(() => brandParam.split(",").filter(Boolean), [brandParam]);
  const sort = (sorts.includes(params.get("sort") as SortKey) ? params.get("sort") : "featured") as SortKey;

  const [query, setQuery] = useState(q);
  const [quick, setQuick] = useState<Product | null>(null);
  const [compare, setCompare] = useState<Product[]>([]);
  const [sheet, setSheet] = useState(false);

  const update = useCallback(
    (next: Record<string, string | null>) => {
      const sp = new URLSearchParams(params.toString());
      Object.entries(next).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
      const s = sp.toString();
      router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  const toggle = (key: "category" | "brand", list: string[], value: string) => {
    const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    update({ [key]: next.length ? next.join(",") : null });
  };

  const results = useMemo(() => {
    let list = searchProducts(base, q);
    if (cats.length) list = list.filter((p) => cats.includes(p.category));
    if (selBrands.length) list = list.filter((p) => selBrands.includes(p.brand));
    const by = [...list];
    if (sort === "newest") by.sort((a, b) => b.addedOrder - a.addedOrder);
    if (sort === "nameAsc") by.sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
    if (sort === "nameDesc") by.sort((a, b) => b.name[locale].localeCompare(a.name[locale], locale));
    if (sort === "brand") by.sort((a, b) => a.brand.localeCompare(b.brand));
    if (sort === "featured" && !q) by.sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return by;
  }, [base, q, cats, selBrands, sort, locale]);

  const active = cats.length + selBrands.length + (q ? 1 : 0);
  const clear = () => {
    setQuery("");
    update({ q: null, category: null, brand: null });
  };

  const toggleCompare = (p: Product) =>
    setCompare((c) => (c.some((x) => x.slug === p.slug) ? c.filter((x) => x.slug !== p.slug) : c.length >= 3 ? [...c.slice(1), p] : [...c, p]));

  const chip = (on: boolean) =>
    cn(
      "focus-cobalt min-h-10 rounded-[4px] px-3 text-[0.95rem] transition-colors",
      on ? "bg-ink text-enamel" : "bg-plinth text-ink hover:bg-mist",
    );

  const filters = (
    <div className="grid gap-8">
      {availableCats.length > 1 && (
        <fieldset>
          <legend className="mb-3 text-sm text-steel">{dict.listing.category}</legend>
          <div className="flex flex-wrap gap-1.5">
            {availableCats.map((c) => (
              <button key={c.key} type="button" aria-pressed={cats.includes(c.key)} onClick={() => toggle("category", cats, c.key)} className={chip(cats.includes(c.key))}>
                {c.name[locale]}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-3 text-sm text-steel">{dict.listing.brand}</legend>
        <div className="flex flex-wrap gap-1.5">
          {brands.map((b) => (
            <button key={b} type="button" aria-pressed={selBrands.includes(b)} onClick={() => toggle("brand", selBrands, b)} className={chip(selBrands.includes(b))}>
              {b}
            </button>
          ))}
        </div>
      </fieldset>
      {active > 0 && (
        <button type="button" onClick={clear} className="link-draw w-fit font-semibold text-cobalt">
          {dict.listing.clear}
        </button>
      )}
    </div>
  );

  return (
    <div className="on-light">
      {/* Toolbar */}
      <div className="shell sticky-under-header sticky z-30 border-b border-[var(--line)] bg-enamel/95 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <form
            role="search"
            className="relative flex min-w-0 flex-1 basis-full items-center sm:basis-0"
            onSubmit={(e) => {
              e.preventDefault();
              update({ q: query.trim() || null });
            }}
          >
            <Search className="pointer-events-none absolute start-3 size-4 text-steel" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                update({ q: e.target.value.trim() || null });
              }}
              placeholder={dict.nav.searchPlaceholder}
              aria-label={dict.listing.searchLabel}
              className="focus-cobalt h-11 w-full rounded-[12px] bg-plinth ps-10 pe-3 outline-none placeholder:text-steel"
            />
          </form>
          <label className="flex h-11 items-center gap-2 rounded-[4px] bg-plinth px-3">
            <span className="hidden text-sm text-steel sm:inline">{dict.listing.sort}</span>
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="focus-cobalt bg-transparent font-medium outline-none"
              aria-label={dict.listing.sort}
            >
              {sorts.map((s) => (
                <option key={s} value={s}>
                  {dict.listing.sortOptions[s]}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setSheet(true)} className="focus-cobalt flex h-11 items-center gap-2 rounded-[4px] bg-ink px-4 font-semibold text-enamel lg:hidden">
            <SlidersHorizontal className="size-4" aria-hidden />
            {dict.listing.filters}
            {active > 0 && <span className="tabular grid size-5 place-items-center rounded-full bg-signal text-xs text-ink">{active}</span>}
          </button>
        </div>
      </div>

      <div className="shell grid gap-10 py-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block" aria-label={dict.listing.filters}>
          <div className="sticky top-28">{filters}</div>
        </aside>

        <div>
          <p className="tabular mb-6 text-sm text-steel" aria-live="polite">
            {dict.listing.showing} {results.length} {dict.listing.of} {base.length} {dict.common.products}
          </p>
          {base.length === 0 ? (
            <div className="rounded-[4px] bg-plinth p-10">
              <p className="display display-sm">{dict.listing.none}</p>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-6">
                {dict.nav.whatsapp}
              </a>
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-[4px] bg-plinth p-10">
              <p className="display display-sm">{dict.listing.empty}</p>
              <button type="button" onClick={clear} className="btn btn-ink mt-6">
                {dict.listing.clear}
              </button>
            </div>
          ) : (
            <motion.ul layout className="grid grid-flow-dense grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 sm:gap-y-12 lg:grid-cols-3">
              <AnimatePresence>
                {results.map((p, i) => (
                  <motion.li
                    key={p.slug}
                    layout
                    initial={reduced ? false : { opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className={cn("flex", editorial && i % 7 === 0 && results.length > 3 && "col-span-2 lg:row-span-2")}
                  >
                    <div className="flex w-full flex-col">
                      <ProductCard
                        product={p}
                        feature={editorial && i % 7 === 0 && results.length > 3}
                        onQuickView={setQuick}
                        compared={compare.some((c) => c.slug === p.slug)}
                        onCompare={toggleCompare}
                      />
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </div>

      {/* Mobile filter sheet */}
      <AnimatePresence>
        {sheet && (
          <motion.div className="fixed inset-0 z-[85] flex items-end bg-[rgb(7_11_31/0.6)] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && setSheet(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={dict.listing.filters}
              data-lenis-prevent
              className="max-h-[85svh] w-full overflow-y-auto rounded-t-[10px] bg-enamel p-6 pb-10"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="display text-[1.24rem]">{dict.listing.filters}</h2>
                <button type="button" onClick={() => setSheet(false)} aria-label={dict.common.close} className="grid size-11 place-items-center rounded-[4px] hover:bg-plinth">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              {filters}
              <button type="button" onClick={() => setSheet(false)} className="btn btn-ink mt-8 w-full justify-center">
                {dict.listing.apply} ({results.length})
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickView product={quick} onClose={() => setQuick(null)} />
      <CompareBar items={compare} onRemove={toggleCompare} onClear={() => setCompare([])} />
    </div>
  );
}
