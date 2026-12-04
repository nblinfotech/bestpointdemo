import { Suspense } from "react";
import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { getProductsByCategory } from "@/data/catalog";
import type { CategoryKey } from "@/data/types";
import { getDictionary } from "@/lib/i18n";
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

const seoCopy: Record<DepartmentKey, { en: string; ar: string }> = {
  cameras: {
    en: "Cameras in Dubai: Sony and Canon mirrorless cameras, vlogging cameras, GoPro action cameras and Hikvision CCTV cameras for homes, shops and offices. Enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "كاميرات في دبي: كاميرات ميرورلس من سوني وكانون، وكاميرات فلوق، وكاميرات أكشن GoPro، وكاميرات مراقبة هيكفيجن للمنازل والمحلات والمكاتب. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  drones: {
    en: "DJI drones in Dubai: Mini 4 Pro, Air 3, Avata 2 FPV and Mavic 3 Pro camera drones for travel, content creation and professional work. Enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "درونز DJI في دبي: ميني 4 برو وإير 3 وأفاتا 2 FPV ومافيك 3 برو للسفر وصناعة المحتوى والأعمال الاحترافية. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  gaming: {
    en: "Gaming PCs built to order, gaming laptops and gaming monitors in Dubai. Assemble your PC and enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "أجهزة ألعاب تُجمّع حسب الطلب ولابتوب ألعاب وشاشات ألعاب في دبي. جمّع جهازك واستفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  laptops: {
    en: "Laptops and desktops in Dubai from HP, Lenovo, Asus, Dell, MSI, Apple and Acer. Enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "لابتوب وأجهزة كمبيوتر في دبي من HP ولينوفو وأسوس وديل وMSI وأبل وأيسر. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  servers: {
    en: "HP, Dell and Lenovo servers in Dubai with installation and configuration. Best Point, Al Sabkha Road, Deira.",
    ar: "خوادم HP وديل ولينوفو في دبي مع التركيب والإعداد. بست بوينت، شارع السبخة، ديرة.",
  },
  pos: {
    en: "POS systems in Dubai: terminals, receipt printers and barcode scanners from Epson, Pozer and Honeywell. Best Point, Deira.",
    ar: "أنظمة نقاط البيع في دبي: أجهزة كاشير وطابعات إيصالات وماسحات باركود من إبسون وبوزر وهانيويل. بست بوينت، ديرة.",
  },
  network: {
    en: "Network products in Dubai: D-Link, TP-Link, Ubiquiti, Mercusys and Huawei routers, switches and access points. Best Point, Deira.",
    ar: "منتجات الشبكات في دبي: راوترات وسويتشات ونقاط وصول دي-لينك وتي بي-لينك ويوبيكويتي وميركوسيس وهواوي. بست بوينت، ديرة.",
  },
  printers: {
    en: "Laser, ink tank and all-in-one printers in Dubai. Enquire on WhatsApp at Best Point Electronics Trading, Al Sabkha Road, Deira.",
    ar: "طابعات ليزر وخزان حبر ومتعددة الوظائف في دبي. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
};

export async function departmentMetadata(params: Promise<{ locale: string }>, key: DepartmentKey): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: `/${departments[key].route}`,
    title: locale === "ar" ? `${dict.categories[key].title} في دبي` : `${dict.categories[key].title} in Dubai`,
    description: seoCopy[key][locale],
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
          <p>{seoCopy[department][locale]}</p>
        </div>
      </section>
    </>
  );
}
