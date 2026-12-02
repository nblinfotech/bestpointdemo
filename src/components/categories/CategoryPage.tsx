import { Suspense } from "react";
import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { getProductsByCategory } from "@/data/catalog";
import type { CategoryKey } from "@/data/types";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { ProductListing } from "@/components/products/ProductListing";
import { WashingHero } from "./WashingHero";
import { CoolingHero } from "./CoolingHero";
import { LaptopHero } from "./LaptopHero";
import { PrinterHero } from "./PrinterHero";
import { SmallHero } from "./SmallHero";
import { HomeAppliancesHero } from "./HomeAppliancesHero";
import { NetworkHero, PosHero, ServersHero } from "./TechHeroes";
import { Swoosh } from "@/components/ui/Swoosh";

export type DepartmentKey = "homeAppliances" | "washing" | "cooling" | "laptops" | "printers" | "small" | "servers" | "pos" | "network";

export const departments: Record<DepartmentKey, { route: string; scope: CategoryKey[] }> = {
  homeAppliances: { route: "home-appliances", scope: ["washing", "cooling", "large", "small"] },
  washing: { route: "washing-machines", scope: ["washing"] },
  cooling: { route: "air-conditioners", scope: ["cooling"] },
  laptops: { route: "laptops", scope: ["laptops"] },
  printers: { route: "printers", scope: ["printers"] },
  small: { route: "small-appliances", scope: ["small"] },
  servers: { route: "servers", scope: ["servers"] },
  pos: { route: "pos-systems", scope: ["pos"] },
  network: { route: "network-products", scope: ["network"] },
};

const seoCopy: Record<DepartmentKey, { en: string; ar: string }> = {
  homeAppliances: {
    en: "Home appliances in Dubai: washing machines, air conditioners, refrigerators, dishwashers and small appliances at Best Point Electronics Trading, Al Sabkha Road, Deira.",
    ar: "أجهزة منزلية في دبي: غسالات ومكيفات وثلاجات وغسالات صحون وأجهزة صغيرة لدى بست بوينت لتجارة الإلكترونيات، شارع السبخة، ديرة.",
  },
  washing: {
    en: "Washing machines and washer dryers in Dubai. Enquire on WhatsApp for price and availability at Best Point Electronics Trading, Al Sabkha Road, Deira.",
    ar: "غسالات وغسالات مع مجفف في دبي. استفسر عبر واتساب عن السعر والتوفر لدى بست بوينت، شارع السبخة، ديرة.",
  },
  cooling: {
    en: "Split and portable air conditioners in Dubai. Enquire on WhatsApp at Best Point Electronics Trading, Al Sabkha Road, Deira.",
    ar: "مكيفات سبليت ومتنقلة في دبي. استفسر عبر واتساب لدى بست بوينت لتجارة الإلكترونيات، شارع السبخة، ديرة.",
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
  small: {
    en: "Small home appliances in Dubai: air fryers, kettles, blenders, irons, microwaves and coffee machines. Best Point Electronics Trading, Al Sabkha Road, Deira.",
    ar: "أجهزة منزلية صغيرة في دبي: قلايات هوائية وغلايات وخلاطات ومكاوي وميكروويف وماكينات قهوة. بست بوينت، شارع السبخة، ديرة.",
  },
};

export async function departmentMetadata(params: Promise<{ locale: string }>, key: DepartmentKey): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: `/${departments[key].route}`,
    title: dict.categories[key].title,
    description: seoCopy[key][locale],
  });
}

export function CategoryPage({ department }: { department: DepartmentKey }) {
  const { scope } = departments[department];
  const count = getProductsByCategory(scope).length;
  const hero = {
    homeAppliances: <HomeAppliancesHero count={count} />,
    washing: <WashingHero count={count} />,
    cooling: <CoolingHero count={count} />,
    laptops: <LaptopHero count={count} />,
    printers: <PrinterHero count={count} />,
    small: <SmallHero count={count} />,
    servers: <ServersHero count={count} />,
    pos: <PosHero count={count} />,
    network: <NetworkHero count={count} />,
  }[department];

  return (
    <>
      {hero}
      <Swoosh to="var(--color-enamel)" className="-mt-px" />
      <section data-theme="light" className="pt-6">
        <Suspense>
          <ProductListing scope={scope} editorial={count > 4} />
        </Suspense>
      </section>
    </>
  );
}
