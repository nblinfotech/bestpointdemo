import type { Metadata } from "next";
import { site, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { categoryHref, getCategories } from "@/data/catalog";
import { brandsByLine } from "@/data/company";
import { services, type Faq, type Service } from "@/data/services";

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
  const ar = locale === "ar";
  return {
    "@context": "https://schema.org",
    "@type": ["ElectronicsStore", "ComputerStore"],
    "@id": `${site.url}/#store`,
    name: site.name,
    legalName: site.legalName,
    alternateName: [site.nameAr, "Best Point", "Best Point Electronics", "بست بوينت"],
    slogan: ar ? site.taglineAr : site.tagline,
    description: getDictionary(locale).meta.description,
    email: site.email,
    url: `${site.url}/${locale}`,
    logo: `${site.url}/brand/bp-mark.svg`,
    image: [`${site.url}/og/${locale}.png`],
    telephone: site.phone.href.replace(/^tel:/, ""),
    contactPoint: [
      { "@type": "ContactPoint", telephone: site.phone.href.replace(/^tel:/, ""), contactType: "customer service", areaServed: "AE", availableLanguage: ["English", "Arabic"] },
      { "@type": "ContactPoint", telephone: `+${site.whatsapp.number}`, contactType: "sales", areaServed: "AE", availableLanguage: ["English", "Arabic"] },
      { "@type": "ContactPoint", telephone: `+${site.pcWhatsapp.number}`, contactType: "sales", name: "Custom PC builds", areaServed: "AE" },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.building}, ${site.address.landmark}, ${site.address.street}`,
      addressLocality: `${site.address.area}, ${site.address.city}`,
      addressRegion: site.address.city,
      addressCountry: site.address.country,
    },
    areaServed: [
      { "@type": "City", name: "Dubai" },
      { "@type": "Country", name: "United Arab Emirates" },
    ],
    hasMap: site.maps.search,
    sameAs: [site.social.instagram, site.social.facebook].filter(Boolean),
    knowsLanguage: ["en", "ar"],
    brand: brandsByLine.flatMap((b) => b.brands).filter((b, i, all) => all.indexOf(b) === i).map((name) => ({ "@type": "Brand", name })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: ar ? "الأقسام" : "Departments",
      itemListElement: getCategories().map((c) => ({
        "@type": "OfferCatalog",
        name: c.name[locale],
        url: `${site.url}${categoryHref(locale, c)}`,
      })),
    },
    makesOffer: services.map((sv) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: sv.name[locale],
        description: sv.summary[locale],
        areaServed: { "@type": "City", name: "Dubai" },
        provider: { "@id": `${site.url}/#store` },
      },
    })),
  };
}

/** The site itself, with the on-site product search. */
export function websiteJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: `${site.url}/${locale}`,
    name: site.name,
    alternateName: [site.nameAr, "Best Point"],
    inLanguage: locale === "ar" ? "ar-AE" : "en-AE",
    publisher: { "@id": `${site.url}/#store` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${site.url}/${locale}/products?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(it.path ? { item: `${site.url}${it.path}` } : {}),
    })),
  };
}

export function faqJsonLd(list: Faq[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((f) => ({
      "@type": "Question",
      name: f.q[locale],
      acceptedAnswer: { "@type": "Answer", text: f.a[locale] },
    })),
  };
}

export function serviceJsonLd(list: Service[], locale: Locale) {
  return list.map((sv) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${site.url}/${locale}/services#${sv.id}`,
    name: sv.name[locale],
    description: sv.body[locale],
    serviceType: sv.name.en,
    areaServed: { "@type": "City", name: "Dubai" },
    provider: { "@id": `${site.url}/#store` },
    url: `${site.url}/${locale}/services#${sv.id}`,
  }));
}
