import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { site, whatsappLink, generalEnquiryMessage, type Locale } from "@/config/site";
import { categoryHref, getCategory } from "@/data/catalog";
import { brandsByLine } from "@/data/company";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { BpMark } from "@/components/ui/Wordmark";
import { Swoosh } from "@/components/ui/Swoosh";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ExportsBoard } from "@/components/home/ExportsBoard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/about", title: dict.nav.about, description: `${dict.about.lead} ${dict.about.body[1]}` });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const a = dict.about;
  return (
    <>
      {/* Cover, after the company profile: title, Dubai in a circle, the bp mark */}
      <section data-theme="light" className="relative overflow-hidden pt-[calc(var(--header-h)+2.5rem)]">
        <div className="shell grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="font-display text-lg font-medium text-cobalt">{dict.nav.about}</p>
            <h1 className="display display-xl mt-3 text-ink">{a.title}</h1>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[30rem]">
            <div className="absolute inset-0 overflow-hidden rounded-full ring-[10px] ring-plinth">
              <Image
                src="/brand/dubai-skyline.jpg"
                alt={locale === "ar" ? "أفق دبي عند الغسق" : "Dubai skyline at dusk"}
                fill
                preload
                sizes="(min-width: 1024px) 30rem, 90vw"
                className="object-cover"
              />
            </div>
            <span className="absolute -start-2 bottom-6 grid size-28 place-items-center rounded-full bg-white shadow-[0_20px_40px_-20px_rgb(14_20_48/0.5)]">
              <BpMark className="h-16 w-auto" />
            </span>
          </div>
        </div>
        <Swoosh className="mt-12" to="var(--color-plinth)" />
      </section>

      <section data-theme="light" aria-labelledby="overview-title" className="bg-plinth pb-24 pt-10 md:pb-32">
        <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="overview-title" className="display display-md text-cobalt">
              {a.overviewTitle}
            </h2>
            <p className="display display-sm mt-6 max-w-[28ch] font-semibold leading-snug">{a.lead}</p>
            <p className="mt-6 max-w-[60ch] text-ink/85">{a.overview}</p>
          </div>
          <div>
            <h2 className="display display-md text-cobalt">{a.aboutTitle}</h2>
            <div className="mt-6 grid gap-5 text-ink/85">
              {a.body.map((b) => (
                <p key={b} className="max-w-[60ch]">
                  {b}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ServicesSection locale={locale} dict={dict} />

      <ExportsBoard />

      <section data-theme="light" aria-labelledby="why-title" className="py-24 md:py-32">
        <div className="shell">
          <h2 id="why-title" className="display display-lg">
            {a.whyTitle}
          </h2>
          <ul className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2">
            {a.why.map((w) => (
              <li key={w.title} className="flex gap-5 border-t-2 border-cobalt pt-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-signal text-ink">
                  <Check className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="display text-[1.5rem]">{w.title}</h3>
                  <p className="mt-2 max-w-[48ch] text-ink/80">{w.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-theme="light" aria-labelledby="brands-title" className="bg-plinth py-24 md:py-32">
        <div className="shell">
          <h2 id="brands-title" className="display display-lg">
            {dict.home.brandsTitle}
          </h2>
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[14px] bg-mist sm:grid-cols-2 lg:grid-cols-5">
            {brandsByLine.map((line) => {
              const cat = getCategory(line.key);
              return (
                <li key={line.key} className="flex flex-col gap-4 bg-white p-6">
                  <Link href={categoryHref(locale, cat)} className="link-draw w-fit font-display font-semibold text-cobalt">
                    {cat.name[locale]}
                  </Link>
                  <ul className="grid gap-1.5">
                    {line.brands.map((b) => (
                      <li key={b} className="flex items-center gap-2 font-display text-[1.15rem] font-medium" dir="ltr">
                        <span className="size-1.5 rounded-full bg-signal" aria-hidden />
                        {b}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section data-theme="light" aria-labelledby="how-title" className="py-24 md:py-32">
        <div className="shell">
          <h2 id="how-title" className="display display-md">
            {a.howTitle}
          </h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {a.how.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 rounded-[14px] bg-plinth p-6 md:p-8">
                <span className="display tabular grid size-14 place-items-center rounded-full bg-cobalt text-[1.6rem] text-white">{i + 1}</span>
                <h3 className="display mt-2 text-[1.45rem]">{s.title}</h3>
                <p className="max-w-[34ch] text-ink/75">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-2">
            <a href={whatsappLink(generalEnquiryMessage(locale))} target="_blank" rel="noopener noreferrer" className="btn btn-signal">
              <WhatsAppIcon className="size-5" />
              <span>{dict.common.enquireWhatsapp}</span>
            </a>
            <Link href={`/${locale}/contact`} className="btn btn-ink">
              {dict.nav.contact}
            </Link>
            <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-line text-ink">
              <span>{dict.common.getDirections}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
