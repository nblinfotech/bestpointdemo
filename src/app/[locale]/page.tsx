import { siteContent } from "@/lib/server/site-content";
import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { CategoryAccordion } from "@/components/home/CategoryAccordion";
import { FeaturedShowcase } from "@/components/home/FeaturedShowcase";
import { RoomExplorer } from "@/components/home/RoomExplorer";
import { TechLens } from "@/components/home/TechLens";
import { StoreSection } from "@/components/home/StoreSection";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ExportsBoard } from "@/components/home/ExportsBoard";
import { AdSlot } from "@/components/ads/AdSlot";
import { BrandsStrip } from "@/components/home/BrandsStrip";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  return pageMetadata({ locale, path: "" });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return (
    <>
      <HeroCarousel />
      <AdSlot placement="home-top" className="pb-0 md:pb-0" />
      <CategoryAccordion />
      <FeaturedShowcase />
      <BrandsStrip />
      <AdSlot placement="home-middle" />
      <RoomExplorer />
      <TechLens />
      <ServicesSection locale={locale} dict={dict} />
      <ExportsBoard />
      <StoreSection locale={locale} dict={dict} />
    </>
  );
}
