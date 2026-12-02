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

export type DepartmentKey = "homeAppliances" | "washing" | "cooling" | "laptops" | "printers" | "small";

export const departments: Record<DepartmentKey, { route: string; scope: CategoryKey[] }> = {
  homeAppliances: { route: "home-appliances", scope: ["washing", "cooling", "large", "small"] },
  washing: { route: "washing-machines", scope: ["washing"] },
  cooling: { route: "air-conditioners", scope: ["cooling"] },
  laptops: { route: "laptops", scope: ["laptops"] },
  printers: { route: "printers", scope: ["printers"] },
  small: { route: "small-appliances", scope: ["small"] },
};

const seoCopy: Record<DepartmentKey, { en: string; ar: string }> = {
  homeAppliances: {
    en: "Home appliances in Dubai: washing machines, air conditioners, refrigerators, dishwashers and small appliances at Best Point Electronics Trading, Naif Road.",
    ar: "أجهزة منزلية في دبي: غسالات ومكيفات وثلاجات وغسالات صحون وأجهزة صغيرة لدى بست بوينت لتجارة الإلكترونيات، شارع نايف.",
  },
  washing: {
    en: "Washing machines and washer dryers in Dubai. Enquire on WhatsApp for price and availability at Best Point Electronics Trading, Naif Road, Deira.",
    ar: "غسالات وغسالات مع مجفف في دبي. استفسر عبر واتساب عن السعر والتوفر لدى بست بوينت، شارع نايف، ديرة.",
  },
  cooling: {
    en: "Split and portable air conditioners in Dubai. Enquire on WhatsApp at Best Point Electronics Trading, Naif Road.",
    ar: "مكيفات سبليت ومتنقلة في دبي. استفسر عبر واتساب لدى بست بوينت لتجارة الإلكترونيات، شارع نايف.",
  },
  laptops: {
    en: "Laptops in Dubai for study, office and everyday use. Enquire on WhatsApp at Best Point Electronics Trading, Naif Road.",
    ar: "أجهزة لابتوب في دبي للدراسة والعمل والاستخدام اليومي. استفسر عبر واتساب لدى بست بوينت، شارع نايف.",
  },
  printers: {
    en: "Laser, ink tank and all-in-one printers in Dubai. Enquire on WhatsApp at Best Point Electronics Trading, Naif Road.",
    ar: "طابعات ليزر وخزان حبر ومتعددة الوظائف في دبي. استفسر عبر واتساب لدى بست بوينت، شارع نايف.",
  },
  small: {
    en: "Small home appliances in Dubai: air fryers, kettles, blenders, irons, microwaves and coffee machines. Best Point Electronics Trading, Naif Road.",
    ar: "أجهزة منزلية صغيرة في دبي: قلايات هوائية وغلايات وخلاطات ومكاوي وميكروويف وماكينات قهوة. بست بوينت، شارع نايف.",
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
  }[department];

  return (
    <>
      {hero}
      <section data-theme="light" className="pt-10">
        <Suspense>
          <ProductListing scope={scope} editorial={count > 4} />
        </Suspense>
      </section>
    </>
  );
}
