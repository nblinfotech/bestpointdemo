import type { Metadata } from "next";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";

/** Builds page metadata with canonical, hreflang alternates and Open Graph. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  image,
}: {
  locale: Locale;
  path: string; // without locale, e.g. "/laptops" or ""
  title?: string;
  description?: string;
  image?: string;
}): Metadata {
  const dict = getDictionary(locale);
  const fullTitle = title ? `${title} | ${locale === "ar" ? "بست بوينت" : "Best Point Electronics Trading"}` : dict.meta.title;
  const desc = description ?? dict.meta.description;
  const url = `/${locale}${path}`;
  return {
    title: { absolute: fullTitle },
    description: desc,
    alternates: {
      canonical: url,
      languages: { en: `/en${path}`, ar: `/ar${path}`, "x-default": `/en${path}` },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: locale === "ar" ? "ar_AE" : "en_AE",
      alternateLocale: locale === "ar" ? "en_AE" : "ar_AE",
      url,
      title: fullTitle,
      description: desc,
      images: [{ url: image ?? `/og/${locale}.png`, width: 1200, height: 630, alt: site.name }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description: desc },
  };
}

/** LocalBusiness structured data, limited to facts from the public listing. */
export function localBusinessJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    "@id": `${site.url}/#store`,
    name: site.name,
    legalName: site.legalName,
    alternateName: site.nameAr,
    slogan: site.tagline,
    email: site.email,
    url: `${site.url}/${locale}`,
    telephone: ["+97142282635", "+971565464941"],
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.building}, ${site.address.landmark}, ${site.address.street}, ${site.address.area}`,
      addressLocality: site.address.city,
      addressRegion: site.address.city,
      addressCountry: site.address.country,
    },
    areaServed: { "@type": "City", name: "Dubai" },
    hasMap: site.maps.search,
    knowsAbout: [
      "Laptops and desktops",
      "Servers",
      "POS systems",
      "Network products",
      "Computer accessories",
      "Home appliances",
      "Washing machines",
      "Air conditioners",
      "Laptops",
      "Printers",
      "Small home appliances",
      "Electronics",
    ],
  };
}
