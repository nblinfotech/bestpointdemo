import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { categoryHref, getAllProducts, getCategories } from "@/data/catalog";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { ProductListing } from "@/components/products/ProductListing";
import { Swoosh } from "@/components/ui/Swoosh";
import { AdSlot } from "@/components/ads/AdSlot";
import { asset } from "@/lib/asset";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/products",
    title: dict.nav.allProducts,
    description:
      locale === "ar"
        ? "تصفّح الكمبيوتر والألعاب في بست بوينت، شارع السبخة، ديرة، دبي: لابتوب وأجهزة كمبيوتر وأجهزة ألعاب وطابعات وخوادم وأنظمة نقاط بيع ومنتجات شبكات."
        : "Browse computers and gaming at Best Point, Al Sabkha Road, Deira, Dubai: laptops, desktops, gaming PCs, printers, servers, POS systems and network products.",
  });
}

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const total = getAllProducts().length;
  return (
    <>
      <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-14 pt-[calc(var(--header-h)+3rem)] text-enamel">
        <div aria-hidden className="pointer-events-none absolute -end-[10%] -top-[25%] size-[60vw] max-w-[48rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.45),transparent_65%)]" />
        <div aria-hidden className="pointer-events-none absolute bottom-[-30%] start-[20%] size-[40vw] max-w-[30rem] rounded-full bg-[radial-gradient(circle,rgb(255_211_26/0.14),transparent_65%)]" />
        <div className="shell relative grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p data-reveal="fade" className="tabular text-sm text-enamel/60">
              {total} {dict.common.products}
            </p>
            <h1 data-reveal="rise" className="display display-xl mt-2 [--reveal-delay:100ms]">{dict.listing.title}</h1>
          </div>
          <p data-reveal className="lede text-enamel/80 [--reveal-delay:300ms]">{dict.listing.intro}</p>
        </div>
        <nav aria-label={dict.nav.menuCategories} className="relative mt-10">
          <ul data-reveal-group className="no-scrollbar shell flex gap-2 overflow-x-auto pb-4 pt-2 [--reveal-delay:350ms]">
            <li className="shrink-0">
              <Link href={`/${locale}/assemble-your-pc`} className="lift group flex h-full w-44 flex-col rounded-[6px] bg-signal p-3 text-ink hover:bg-signal-light">
                <span className="relative aspect-[4/3]">
                  <Image src={asset("/renders/best-point-custom-gaming-pc-front.svg")} alt="" fill unoptimized sizes="11rem" className="object-contain transition-transform duration-500 group-hover:scale-105" />
                </span>
                <span className="mt-2 font-semibold">{dict.nav.buildPc}</span>
              </Link>
            </li>
            {getCategories().map((c) => (
              <li key={c.key} className="shrink-0">
                <Link href={categoryHref(locale, c)} className="lift group flex h-full w-44 flex-col rounded-[6px] bg-enamel/[0.06] p-3 ring-1 ring-enamel/10 hover:bg-cobalt">
                  <span className="relative aspect-[4/3]">
                    <Image src={asset(c.cover)} alt="" fill unoptimized sizes="11rem" className="object-contain transition-transform duration-500 group-hover:scale-105" />
                  </span>
                  <span className="mt-2 font-semibold">{c.name[locale]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
      <Swoosh to="var(--color-enamel)" className="-mt-px" />
      <AdSlot placement="showroom" className="pb-2 pt-4 md:pb-4 md:pt-6" />
      <section data-theme="light" className="pt-4">
        <Suspense>
          <ProductListing />
        </Suspense>
      </section>
    </>
  );
}
