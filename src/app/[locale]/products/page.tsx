import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { categoryHref, getAllProducts, getCategories } from "@/data/catalog";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { ProductListing } from "@/components/products/ProductListing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/products",
    title: dict.nav.allProducts,
    description:
      locale === "ar"
        ? "تصفّح الإلكترونيات والأجهزة المنزلية في بست بوينت، شارع السبخة، دبي: غسالات ومكيفات ولابتوب وطابعات وأجهزة صغيرة."
        : "Browse electronics and home appliances at Best Point, Al Sabkha Road, Deira, Dubai: laptops, desktops, printers, servers, POS systems, network products, washing machines, air conditioners and small appliances.",
  });
}

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const total = getAllProducts().length;
  return (
    <>
      <section data-theme="light" className="pt-[calc(var(--header-h)+3rem)]">
        <div className="shell grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="tabular text-sm text-steel">
              {total} {dict.common.products}
            </p>
            <h1 className="display display-xl mt-2">{dict.listing.title}</h1>
          </div>
          <p className="lede text-ink/80">{dict.listing.intro}</p>
        </div>
        <nav aria-label={dict.nav.menuCategories} className="mt-10">
          <ul className="no-scrollbar shell flex gap-2 overflow-x-auto pb-2">
            {getCategories().map((c) => (
              <li key={c.key} className="shrink-0">
                <Link href={categoryHref(locale, c)} className="group flex w-44 flex-col rounded-[4px] bg-plinth p-3 transition-colors hover:bg-ink hover:text-enamel">
                  <span className="relative aspect-[4/3]">
                    <Image src={c.cover} alt="" fill unoptimized sizes="11rem" className="object-contain transition-transform duration-500 group-hover:scale-105" />
                  </span>
                  <span className="mt-2 font-semibold">{c.name[locale]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
      <section data-theme="light" className="pt-8">
        <Suspense>
          <ProductListing />
        </Suspense>
      </section>
    </>
  );
}
