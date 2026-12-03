import type { Metadata } from "next";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { PcBuilder } from "@/components/builder/PcBuilder";
import { Swoosh } from "@/components/ui/Swoosh";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/build-your-pc",
    title: dict.builder.title,
    description:
      locale === "ar"
        ? "جهّز جهاز كمبيوتر مخصص في دبي: اختر المعالج وكرت الشاشة والذاكرة والتخزين وأرسل التجميعة عبر واتساب إلى بست بوينت، شارع السبخة، ديرة."
        : "Configure a custom PC in Dubai: choose the processor, graphics card, memory and storage, then send your build on WhatsApp to Best Point, Al Sabkha Road, Deira.",
  });
}

export default async function BuildYourPcPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return (
    <>
      <section data-theme="dark" className="relative overflow-hidden bg-night pb-14 pt-[calc(var(--header-h)+3rem)] text-enamel">
        <div aria-hidden className="pointer-events-none absolute -end-[10%] -top-[20%] size-[55vw] max-w-[44rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.4),transparent_65%)]" />
        <div className="shell relative">
          <h1 className="display display-xl max-w-[12ch]">{dict.builder.title}</h1>
          <p className="lede mt-6 max-w-[52ch] text-enamel/80">{dict.builder.intro}</p>
        </div>
      </section>
      <Swoosh to="var(--color-enamel)" className="-mt-px" />
      <section data-theme="light" className="pt-6">
        <PcBuilder />
      </section>
    </>
  );
}
