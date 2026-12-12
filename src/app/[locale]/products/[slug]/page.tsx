import { siteContent } from "@/lib/server/site-content";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { site, type Locale } from "@/config/site";
import {
  categoryHref,
  getCategory,
  getProduct,
  getProductImages,
  getRelatedProducts,
} from "@/data/catalog";
import type { Product } from "@/data/types";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { LiveGallery, LiveText } from "@/components/products/LiveProduct";
import { PriceTag } from "@/components/products/LivePrice";
import { EnquiryActions } from "@/components/products/EnquiryActions";
import { MobileProductBar } from "@/components/products/MobileProductBar";
import { SpecList } from "@/components/products/SpecList";
import { RelatedProducts } from "@/components/products/RelatedProducts";

// Products come from the admin panel, so any product saved there gets a page.
export const dynamicParams = true;

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  await siteContent();
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const p = getProduct(slug);
  if (!p) return {};
  const raster = getProductImages(p).find((i) => !i.src.endsWith(".svg"))?.src;
  return pageMetadata({
    locale,
    path: `/products/${slug}`,
    title: locale === "ar" ? `${p.brand} ${p.name[locale]} في دبي` : `${p.brand} ${p.name[locale]} in Dubai`,
    description: `${p.description[locale]} ${locale === "ar" ? "استفسر عن السعر عبر واتساب." : "Enquire for price on WhatsApp."}`,
    image: raster,
  });
}

const tint: Record<string, string> = {
  laptops: "bg-[#dfe1ea]",
  printers: "bg-[#dfe1ea]",
  gaming: "bg-[#d9dcf0]",
  drones: "bg-[#dbe4f4]",
  cameras: "bg-[#e4e2ee]",
  servers: "bg-[#dfe1ea]",
  pos: "bg-[#f6ebc4]",
  network: "bg-[#dfe5f8]",
};

/** Product schema only for verified inventory: demo listings never emit it. */
function productJsonLd(p: Product, locale: Locale) {
  if (!p.verified) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.brand} ${p.name[locale]}`,
    brand: { "@type": "Brand", name: p.brand },
    model: p.model,
    description: p.description[locale],
    image: getProductImages(p).map((i) => `${site.url}${i.src}`),
    ...(p.price !== null
      ? { offers: { "@type": "Offer", priceCurrency: "AED", price: p.price, seller: { "@type": "Organization", name: site.name } } }
      : {}),
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  await siteContent();
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const p = getProduct(slug);
  if (!p) notFound();
  const dict = getDictionary(locale);
  const cat = getCategory(p.category);
  const images = getProductImages(p);
  const jsonLd = productJsonLd(p, locale);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: dict.nav.allProducts, item: `${site.url}/${locale}/products` },
      { "@type": "ListItem", position: 2, name: cat.name[locale], item: `${site.url}${categoryHref(locale, cat)}` },
      { "@type": "ListItem", position: 3, name: `${p.brand} ${p.name[locale]}` },
    ],
  };

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <section data-theme="light" className="relative overflow-hidden pt-[calc(var(--header-h)+1.5rem)]">
        {/* Launch-style backdrop: the brand set as a sign behind the product */}
        <p aria-hidden className="display pointer-events-none absolute -top-[0.06em] start-0 select-none whitespace-nowrap text-[18.6vw] leading-none text-ink/[0.045]">
          {p.brand}
        </p>

        <nav aria-label="Breadcrumb" className="shell relative text-sm text-steel">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={`/${locale}/products`} className="link-draw">
                {dict.nav.allProducts}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={categoryHref(locale, cat)} className="link-draw">
                {cat.name[locale]}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-ink">
              {p.brand} {p.name[locale]}
            </li>
          </ol>
        </nav>

        <div className="shell relative mt-6 grid gap-10 pb-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <LiveGallery product={p} images={images} tint={tint[p.category]} />
            {images[0]?.credit && (
              <p className="mt-3 text-xs text-steel">
                {dict.product.photoBy}:{" "}
                <a href={images[0].credit.source} target="_blank" rel="noopener noreferrer" className="link-draw">
                  <bdi>{images[0].credit.author}</bdi>
                </a>
                ,{" "}
                {images[0].credit.licenseUrl ? (
                  <a href={images[0].credit.licenseUrl} target="_blank" rel="noopener noreferrer license" className="link-draw">
                    <bdi>{images[0].credit.license}</bdi>
                  </a>
                ) : (
                  <bdi>{images[0].credit.license}</bdi>
                )}
                , Wikimedia Commons{images[0].credit.cutout ? `, ${dict.product.backgroundRemoved}` : ""}
              </p>
            )}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-steel">
              {p.brand}, {cat.name[locale]}
            </p>
            <h1 className="display mt-2 text-[clamp(1.86rem,3.97vw,4.03rem)]">
              <LiveText product={p} field="name" />
            </h1>
            <p className="lede mt-4 text-ink/80">
              <LiveText product={p} field="tagline" />
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] bg-[var(--line)]">
              <div className="bg-enamel p-4">
                <dt className="text-sm text-steel">{dict.common.brand}</dt>
                <dd className="font-semibold">{p.brand}</dd>
              </div>
              <div className="bg-enamel p-4">
                <dt className="text-sm text-steel">{dict.common.model}</dt>
                <dd className="tabular font-semibold">{p.model}</dd>
              </div>
              <div className="col-span-2 bg-cobalt p-4 text-white">
                <dt className="text-sm text-white/75">{dict.product.priceLabel}</dt>
                <dd className="mt-1">
                  <PriceTag product={p} size="lg" tone="light" />
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <h2 className="font-semibold">{dict.product.enquiryTitle}</h2>
              <p className="mt-1 max-w-[46ch] text-sm text-steel">{dict.product.enquiryIntro}</p>
              <EnquiryActions product={p} className="mt-4" />
              <a href={site.mobile.href} className="link-draw mt-4 inline-flex items-center gap-2 text-sm">
                <Phone className="size-4" aria-hidden />
                {dict.contact.mobile}: <span className="ltr-num tabular">{site.mobile.display}</span>
              </a>
            </div>

          </div>
        </div>
      </section>

      <section data-theme="dark" data-adaptive className="bg-ink py-20 text-enamel md:py-28" aria-labelledby="features-title">
        <div className="shell">
          <h2 id="features-title" className="text-sm text-enamel/60">
            {dict.product.features}
          </h2>
          <ul className="mt-6 grid gap-px overflow-hidden rounded-[4px] bg-enamel/15 md:grid-cols-3">
            {p.highlights[locale].map((h) => (
              <li key={h} className="display flex min-h-44 items-end bg-ink p-6 text-[clamp(1.24rem,2.11vw,2.11rem)] md:min-h-64">
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-theme="light" className="py-20 md:py-28" aria-labelledby="specs-title">
        <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="display display-md">{dict.product.description}</h2>
            <p className="lede mt-6 max-w-[44ch] text-ink/85">{p.description[locale]}</p>
          </div>
          <div>
            <h2 id="specs-title" className="display display-md">
              {dict.product.specifications}
            </h2>
            <SpecList product={p} locale={locale} dict={dict} className="mt-6 text-lg" />
            <p className="mt-3 text-sm text-steel">
              {dict.common.model}: <span className="tabular">{p.model}</span>
            </p>
          </div>
        </div>
      </section>

      <RelatedProducts products={getRelatedProducts(p)} title={dict.product.related} />
      <MobileProductBar product={p} />
    </>
  );
}
