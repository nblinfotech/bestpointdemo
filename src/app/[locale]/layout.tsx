import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { site } from "@/config/site";
import { arabicFont, bodyFont, displayFont } from "@/lib/fonts";
import { dirFor, getDictionary, isLocale, locales } from "@/lib/i18n";
import { localBusinessJsonLd, pageMetadata, websiteJsonLd } from "@/lib/seo";
import { LocaleProvider } from "@/components/layout/LocaleProvider";
import { Header } from "@/components/layout/Header";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import { SearchPalette } from "@/components/layout/SearchPalette";
import { MobileDock } from "@/components/layout/MobileDock";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { IntroShutter } from "@/components/motion/IntroShutter";
import { RouteShutter } from "@/components/motion/RouteShutter";
import { RevealObserver } from "@/components/motion/RevealObserver";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { modeScript } from "@/components/layout/ThemeToggle";
import { OfferBanner } from "@/components/layout/OfferBanner";
import { siteContent } from "@/lib/server/site-content";

export const dynamicParams = false;
// Pages show the content saved in the admin panel, so they render for each visit.
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  await siteContent();
  return {
    metadataBase: new URL(site.url),
    applicationName: site.name,
    ...pageMetadata({ locale, path: "" }),
    formatDetection: { telephone: true },
    appleWebApp: { capable: true, title: "Best Point", statusBarStyle: "black-translucent" },
    category: "Electronics store",
    // Paste the codes from Google Search Console and Bing Webmaster Tools into
    // the hosting environment's variables; nothing is emitted until they exist.
    verification: {
      ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } : {}),
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0f24",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Hide reveal targets before first paint; show everything if hydration never happens. */
const revealScript = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.setAttribute("data-reveals","ready");window.__revealFallback=setTimeout(function(){d.removeAttribute("data-reveals")},4000)}catch(e){}})();`;

// Runs before paint: skip the intro shutter for repeat visits and reduced motion.
const introScript = `try{if(sessionStorage.getItem('bp-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.intro='skip'}}catch(e){document.documentElement.dataset.intro='skip'}`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const content = await siteContent();
  const dict = getDictionary(locale);

  return (
    <html
      lang={locale === "ar" ? "ar-AE" : "en-AE"}
      dir={dirFor(locale)}
      data-mode="dark"
      className={`${displayFont.variable} ${bodyFont.variable} ${arabicFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script dangerouslySetInnerHTML={{ __html: revealScript }} />
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <style>{`html[data-intro="skip"] .intro-shutter{display:none}`}</style>
        <noscript>
          <style>{`.intro-shutter,.route-shutter{display:none}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(locale)) }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd(locale)) }} />
      </head>
      <body>
        <LocaleProvider locale={locale} dict={dict} content={content}>
          <CartProvider>
          <IntroShutter />
          <RouteShutter />
          <SmoothScroll />
          <RevealObserver />
          <Header />
          <MenuOverlay />
          <SearchPalette />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} dict={dict} />
          <WhatsAppFloat />
          <OfferBanner />
          <MobileDock />
          <CartDrawer />
          </CartProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
