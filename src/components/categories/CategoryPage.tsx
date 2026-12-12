import { siteContent } from "@/lib/server/site-content";
import { Suspense } from "react";
import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { getProductsByCategory } from "@/data/catalog";
import type { CategoryKey } from "@/data/types";
import { getDictionary } from "@/lib/i18n";
import { seoDescriptions } from "@/data/seo";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ProductListing } from "@/components/products/ProductListing";
import { LaptopHero } from "./LaptopHero";
import { PrinterHero } from "./PrinterHero";
import { NetworkHero, PosHero, ServersHero } from "./TechHeroes";
import { GamingHero } from "./GamingHero";
import { DronesHero } from "./DronesHero";
import { CamerasHero } from "./CamerasHero";
import { Swoosh } from "@/components/ui/Swoosh";

export type DepartmentKey = "laptops" | "gaming" | "drones" | "cameras" | "printers" | "servers" | "pos" | "network";

export const departments: Record<DepartmentKey, { route: string; scope: CategoryKey[] }> = {
  laptops: { route: "laptops", scope: ["laptops"] },
  gaming: { route: "gaming", scope: ["gaming"] },
  drones: { route: "drones", scope: ["drones"] },
  cameras: { route: "cameras", scope: ["cameras"] },
  printers: { route: "printers", scope: ["printers"] },
  servers: { route: "servers", scope: ["servers"] },
  pos: { route: "pos-systems", scope: ["pos"] },
  network: { route: "network-products", scope: ["network"] },
};


export async function departmentMetadata(params: Promise<{ locale: string }>, key: DepartmentKey): Promise<Metadata> {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: `/${departments[key].route}`,
    title: locale === "ar" ? `${dict.categories[key].title} في دبي` : `${dict.categories[key].title} in Dubai`,
    description: seoDescriptions[key][locale],
  });
}

export function CategoryPage({ department, locale }: { department: DepartmentKey; locale: Locale }) {
  const { scope, route } = departments[department];
  const dict = getDictionary(locale);
  const count = getProductsByCategory(scope).length;
  const hero = {
    laptops: <LaptopHero count={count} />,
    gaming: <GamingHero count={count} />,
    drones: <DronesHero count={count} />,
    cameras: <CamerasHero count={count} />,
    printers: <PrinterHero count={count} />,
    servers: <ServersHero count={count} />,
    pos: <PosHero count={count} />,
    network: <NetworkHero count={count} />,
  }[department];

  const crumbs = breadcrumbJsonLd([
    { name: "Best Point", path: `/${locale}` },
    { name: dict.nav.allProducts, path: `/${locale}/products` },
    { name: dict.categories[department].title, path: `/${locale}/${route}` },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      {hero}
      <Swoosh to="var(--color-enamel)" className="-mt-px" />
      <section data-theme="light" className="pt-6">
        <Suspense>
          <ProductListing scope={scope} editorial={count > 4} />
        </Suspense>
      </section>
      <section data-theme="light" aria-label={dict.categories[department].title} className="shell pb-20">
        <div data-reveal className="max-w-3xl border-t border-[var(--line)] pt-8 text-ink/75">
          <p>{seoDescriptions[department][locale]}</p>
        </div>
      </section>
    </>
  );
}
