"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { getAllProducts, getCategory, primaryImage, productHref } from "@/data/catalog";
import { searchProducts } from "@/lib/search";
import { OPEN_SEARCH } from "@/lib/events";
import { getLenis } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";
import { useLocale } from "./LocaleProvider";
import { asset } from "@/lib/asset";

const all = getAllProducts();

export function SearchPalette() {
  const { locale, dict } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();

  const results = useMemo(() => (query.trim() ? searchProducts(all, query).slice(0, 6) : all.filter((p) => p.featured).slice(0, 4)), [query]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener(OPEN_SEARCH, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_SEARCH, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    getLenis()?.stop();
    document.documentElement.style.overflow = "hidden";
    const id = window.setTimeout(() => input.current?.focus(), 30);
    return () => {
      window.clearTimeout(id);
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (query.trim() && active === -1) go(`/${locale}/products?q=${encodeURIComponent(query.trim())}`);
      else if (results[active]) go(productHref(locale, results[active]));
      else if (query.trim()) go(`/${locale}/products?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-start justify-center bg-[rgb(7_11_31/0.55)] px-3 pt-[9vh] backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={dict.nav.search}
            data-lenis-prevent
            className="w-full max-w-2xl overflow-hidden rounded-[6px] bg-enamel text-ink shadow-[0_40px_120px_-20px_rgb(7_11_31/0.6)]"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-5">
              <Search className="size-5 shrink-0 text-steel" aria-hidden />
              <input
                ref={input}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                placeholder={dict.nav.searchPlaceholder}
                aria-label={dict.nav.search}
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
                className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-steel"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-10 shrink-0 place-items-center rounded-[4px] hover:bg-ink/5"
                aria-label={dict.nav.close}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            {results.length === 0 ? (
              <p className="px-5 py-8 text-steel">{dict.nav.searchEmpty}</p>
            ) : (
              <ul id={listId} role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
                {results.map((p, i) => (
                  <li key={p.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                    <Link
                      href={productHref(locale, p)}
                      onPointerEnter={() => setActive(i)}
                      className={cn(
                        "flex items-center gap-4 rounded-[4px] p-2.5 transition-colors",
                        i === active && "bg-plinth",
                      )}
                    >
                      <span className="relative size-16 shrink-0 rounded-[4px] bg-plinth">
                        <Image src={asset(primaryImage(p).src)} alt="" fill unoptimized sizes="64px" className="object-contain p-1" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-steel">
                          {p.brand}, {getCategory(p.category).name[locale]}
                        </span>
                        <span className="block truncate font-semibold">{p.name[locale]}</span>
                      </span>
                      {i === active && <span className="hidden text-sm text-cobalt sm:block">{dict.common.viewDetails}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {query.trim() && (
              <div className="border-t border-[var(--line)] px-5 py-3">
                <button
                  type="button"
                  className="link-draw font-semibold text-cobalt"
                  onClick={() => go(`/${locale}/products?q=${encodeURIComponent(query.trim())}`)}
                >
                  {dict.nav.viewAllResults}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
