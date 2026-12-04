"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { whatsappLink, generalEnquiryMessage } from "@/config/site";
import { switchLocalePath } from "@/lib/i18n";
import { openMenu, openSearch, SHOW_HEADER } from "@/lib/events";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/ui/Wordmark";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useLocale } from "./LocaleProvider";
import { ThemeToggle, useMode } from "./ThemeToggle";
import { CartIcon } from "@/components/cart/CartButtons";

/**
 * Header adapts to whatever section sits beneath it ([data-theme="dark"]),
 * hides while scrolling down and returns on scroll up.
 */
export function Header() {
  const { locale, dict } = useLocale();
  const pathname = usePathname();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const lastY = useRef(0);
  const mode = useMode();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setSolid(y > 24);
      setHidden(y > 320 && y > lastY.current + 2);
      if (y < lastY.current - 2) setHidden(false);
      lastY.current = y;
      const probe = document.elementsFromPoint(window.innerWidth / 2, 40);
      const owner = probe.find((el) => !el.closest("header") && el.closest("[data-theme]"));
      const section = owner?.closest("[data-theme]");
      const t = section?.getAttribute("data-theme");
      // Adaptive bands are light while the site is in light mode.
      const lightBand = section?.hasAttribute("data-adaptive") && document.documentElement.dataset.mode !== "dark";
      setTheme(t === "dark" && !lightBand ? "dark" : "light");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname, mode]);

  useEffect(() => {
    document.documentElement.dataset.header = hidden ? "hidden" : "shown";
  }, [hidden]);

  useEffect(() => {
    const show = () => setHidden(false);
    window.addEventListener(SHOW_HEADER, show);
    return () => window.removeEventListener(SHOW_HEADER, show);
  }, []);

  const dark = theme === "dark";
  const links = [
    { href: `/${locale}/products`, label: dict.nav.showroom },
    { href: `/${locale}/laptops`, label: dict.categories.laptops.title },
    { href: `/${locale}/gaming`, label: dict.categories.gaming.title },
    { href: `/${locale}/assemble-your-pc`, label: dict.nav.buildPc },
    { href: `/${locale}/services`, label: dict.home.servicesTitle },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  return (
    <header
      data-theme={theme}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color] duration-500 ease-[var(--ease-out-expo)]",
        hidden && "-translate-y-full",
        dark ? "text-enamel" : "text-ink",
        solid && (dark ? "bg-night/95" : "bg-enamel/95"),
        solid && "shadow-[0_1px_0_var(--line)]",
      )}
    >
      <a
        href="#main"
        className="btn btn-signal absolute start-4 top-3 z-10 -translate-y-24 focus:translate-y-0"
      >
        {dict.nav.skip}
      </a>
      <div className="shell flex h-[var(--header-h)] items-center gap-6 xl:gap-4 2xl:gap-6">
        <Link href={`/${locale}`} aria-label="Best Point, home" className="shrink-0">
          <Wordmark tone={dark || mode === "dark" ? "light" : "ink"} className="text-[1.45rem] sm:text-[1.6rem]" />
        </Link>

        <nav aria-label="Primary" className="ms-2 hidden xl:block 2xl:ms-4">
          <ul className="flex items-center gap-4 whitespace-nowrap 2xl:gap-5 font-display text-[0.9rem] font-medium">
            {links.map((l) => {
              const active = pathname === l.href || (l.href.endsWith("/products") && pathname.startsWith(l.href));
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("link-draw py-1", active && "bg-[length:100%_1.5px]")}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={openSearch}
            aria-label={dict.nav.search}
            className={cn("press grid size-11 place-items-center rounded-full md:hidden", dark ? "bg-enamel/10" : "bg-ink/[0.06]")}
          >
            <Search className="size-[1.15rem]" aria-hidden />
          </button>
          <ThemeToggle tone={dark ? "onDark" : "auto"} />
          <CartIcon className={cn("hidden size-11 rounded-full md:grid", dark ? "hover:bg-enamel/10" : "hover:bg-ink/[0.06]")} />
          <button
            type="button"
            onClick={openSearch}
            className={cn(
              "hidden h-11 items-center gap-3 rounded-[4px] px-3 text-[0.95rem] md:flex",
              dark ? "bg-enamel/10 hover:bg-enamel/15" : "bg-ink/[0.06] hover:bg-ink/10",
            )}
          >
            <Search className="size-4" aria-hidden />
            <span className="text-start opacity-80 xl:max-2xl:sr-only 2xl:min-w-24">{dict.nav.search}</span>
            <kbd className="hidden whitespace-nowrap text-xs opacity-60 2xl:inline">Ctrl K</kbd>
          </button>

          <Link
            href={switchLocalePath(pathname, locale === "en" ? "ar" : "en")}
            hrefLang={locale === "en" ? "ar" : "en"}
            aria-label={dict.nav.languageLabel}
            className={cn(
              "grid h-11 min-w-11 place-items-center rounded-[4px] px-3 text-[0.95rem] font-semibold",
              locale === "en" ? "font-arabic" : "font-sans",
              dark ? "hover:bg-enamel/10" : "hover:bg-ink/[0.06]",
            )}
          >
            {dict.nav.language}
          </Link>

          <a
            href={whatsappLink(generalEnquiryMessage(locale))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-signal hidden min-h-11 px-4 md:inline-flex"
          >
            <WhatsAppIcon className="size-[1.15rem]" />
            <span>{dict.nav.whatsapp}</span>
          </a>

          <button
            type="button"
            onClick={openMenu}
            className={cn(
              "group hidden h-11 items-center gap-3 rounded-[4px] ps-3 pe-2 font-semibold md:flex",
              dark ? "hover:bg-enamel/10" : "hover:bg-ink/[0.06]",
            )}
            aria-haspopup="dialog"
          >
            <span>{dict.nav.menu}</span>
            <span aria-hidden className="grid gap-[5px]">
              <span className="block h-[2px] w-6 bg-current transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              <span className="block h-[2px] w-6 bg-current" />
              <span className="block h-[2px] w-4 bg-current transition-[width] group-hover:w-6" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
