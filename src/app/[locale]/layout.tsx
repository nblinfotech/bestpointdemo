import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { site } from "@/config/site";
import { arabicFont, bodyFont, displayFont } from "@/lib/fonts";
import { dirFor, getDictionary, isLocale, locales } from "@/lib/i18n";
import { localBusinessJsonLd, pageMetadata } from "@/lib/seo";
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

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase: new URL(site.url),
    applicationName: site.name,
    ...pageMetadata({ locale, path: "" }),
    formatDetection: { telephone: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#eef0ec",
  width: "device-width",
  initialScale: 1,
};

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
  const dict = getDictionary(locale);

  return (
    <html
      lang={locale === "ar" ? "ar-AE" : "en-AE"}
      dir={dirFor(locale)}
      className={`${displayFont.variable} ${bodyFont.variable} ${arabicFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <style>{`html[data-intro="skip"] .intro-shutter{display:none}`}</style>
        <noscript>
          <style>{`.intro-shutter,.route-shutter{display:none}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(locale)) }}
        />
      </head>
      <body>
        <LocaleProvider locale={locale} dict={dict}>
          <IntroShutter />
          <RouteShutter />
          <SmoothScroll />
          <Header />
          <MenuOverlay />
          <SearchPalette />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} dict={dict} />
          <WhatsAppFloat />
          <MobileDock />
        </LocaleProvider>
      </body>
    </html>
  );
}
