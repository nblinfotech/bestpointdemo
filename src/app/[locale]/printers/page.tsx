import { siteContent } from "@/lib/server/site-content";
import type { Locale } from "@/config/site";
import { CategoryPage, departmentMetadata } from "@/components/categories/CategoryPage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  await siteContent();
  return departmentMetadata(params, "printers");
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  return <CategoryPage locale={locale} department="printers" />;
}
