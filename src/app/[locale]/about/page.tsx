import { siteContent } from "@/lib/server/site-content";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BadgeCheck, Headphones, MapPin, Package, Tags } from "lucide-react";
import { site, whatsappLink, generalEnquiryMessage, type Locale } from "@/config/site";
import { categoryHref, getCategories, getCategory } from "@/data/catalog";
import { brandsByLine, exportMarkets } from "@/data/company";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { BpMark } from "@/components/ui/Wordmark";
import { Swoosh } from "@/components/ui/Swoosh";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { ServicesSection } from "@/components/home/ServicesSection";
import { ExportsBoard } from "@/components/home/ExportsBoard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/about", title: dict.nav.about, description: `${dict.about.lead} ${dict.about.body[1]}` });
}

const whyIcons = [Package, Headphones, Tags, BadgeCheck];

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const a = dict.about;
  const brands = new Set(brandsByLine.flatMap((l) => l.brands)).size;
  const countries = exportMarkets.middleEast.length + exportMarkets.africa.length;
  const stats = [
    { value: String(getCategories().length), label: a.stats.departments },
    { value: `${brands}+`, label: a.stats.brands },
    { value: String(countries), label: a.stats.countries },
    { value: a.stats.languagesValue, label: a.stats.languages },
  ];

  return (
    <>
      {/* Hero */}
      <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+3rem)] text-enamel">
        <div aria-hidden className="pointer-events-none absolute -end-[10%] -top-[20%] size-[60vw] max-w-[50rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.45),transparent_65%)]" />
        <div aria-hidden className="pointer-events-none absolute bottom-[-30%] start-[10%] size-[40vw] max-w-[32rem] rounded-full bg-[radial-gradient(circle,rgb(255_211_26/0.14),transparent_65%)]" />
        <div className="shell relative grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <p data-reveal="fade" className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.14em] text-signal">
              <span className="h-px w-8 bg-signal/60" aria-hidden />
              {dict.nav.about}
            </p>
            <h1 data-reveal="rise" className="display display-xl mt-5 max-w-[14ch] [--reveal-delay:100ms]">
              {a.title}
            </h1>
            <p data-reveal className="lede mt-6 max-w-[50ch] text-enamel/80 [--reveal-delay:250ms]">
              {a.lead}
            </p>
            <div data-reveal className="mt-8 flex flex-wrap gap-2 [--reveal-delay:350ms]">
              <a href={whatsappLink(generalEnquiryMessage(locale))} target="_blank" rel="noopener noreferrer" className="btn btn-signal">
                <WhatsAppIcon className="size-5" />
                <span>{dict.common.enquireWhatsapp}</span>
              </a>
              <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                <MapPin className="size-4" aria-hidden />
                <span>{dict.common.getDirections}</span>
              </a>
            </div>
          </div>

          <div data-reveal="scale" className="relative mx-auto w-full max-w-[32rem] [--reveal-delay:200ms]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] ring-1 ring-enamel/15">
              <Image
                src="/brand/dubai-skyline.jpg"
                alt={locale === "ar" ? "أفق دبي عند الغسق" : "Dubai skyline at dusk"}
                fill
                preload
                sizes="(min-width: 1024px) 32rem, 90vw"
                className="object-cover"
              />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(7_11_31/0.85))]" />
              <p className="absolute bottom-5 start-5 flex items-center gap-2 rounded-full bg-enamel/15 px-4 py-2 text-sm font-semibold backdrop-blur">
                <MapPin className="size-4 text-signal" aria-hidden />
                {a.storeTag}
              </p>
            </div>
            <span className="absolute -start-5 -top-5 grid size-24 place-items-center rounded-[22px] bg-[#ffffff] shadow-[0_24px_50px_-20px_rgb(0_0_0/0.6)]">
              <BpMark className="h-14 w-auto" />
            </span>
          </div>
        </div>

        <div className="shell relative mt-16">
        <dl data-reveal-group className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] bg-enamel/10 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-night/90 p-6">
              <dt className="text-sm text-enamel/60">{s.label}</dt>
              <dd className="display tabular mt-2 text-[clamp(2rem,4vw,3rem)] text-signal">
                <span className="ltr-num">{s.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        </div>
      </section>
      <Swoosh to="var(--color-enamel)" className="-mt-px" />

      {/* Overview and story */}
      <section data-theme="light" aria-labelledby="overview-title" className="pb-24 pt-8 md:pb-32">
        <div className="shell grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <h2 id="overview-title" data-reveal="rise" className="display display-lg">
              {a.overviewTitle}
            </h2>
            <p data-reveal className="mt-6 border-s-4 border-signal ps-5 font-display text-[clamp(1.25rem,2vw,1.6rem)] font-semibold leading-snug [--reveal-delay:150ms]">
              {a.lead}
            </p>
          </div>
          <div data-reveal-group className="grid gap-5 text-[1.05rem] text-ink/80">
            <p>{a.overview}</p>
            <h3 className="display display-sm mt-4 text-ink">{a.aboutTitle}</h3>
            {a.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <ServicesSection locale={locale} dict={dict} />

      {/* Why choose us */}
      <section data-theme="light" aria-labelledby="why-title" className="py-24 md:py-32">
        <div className="shell">
          <h2 id="why-title" data-reveal="rise" className="display display-lg max-w-[18ch]">
            {a.whyTitle}
          </h2>
          <ul data-reveal-group className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {a.why.map((w, i) => {
              const Icon = whyIcons[i];
              return (
                <li key={w.title} className="lift flex flex-col gap-4 rounded-[16px] bg-plinth p-6">
                  <span className="grid size-12 place-items-center rounded-[14px] bg-cobalt text-white">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="font-display text-[1.25rem] font-semibold">{w.title}</h3>
                  <p className="text-ink/75">{w.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Brands */}
      <section data-theme="dark" data-adaptive aria-labelledby="brands-title" className="bg-ink py-24 text-enamel md:py-32">
        <div className="shell">
          <h2 id="brands-title" data-reveal="rise" className="display display-lg">
            {dict.home.brandsTitle}
          </h2>
          <div data-reveal-group className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {brandsByLine.map((line) => {
              const cat = getCategory(line.key);
              return (
                <div key={line.key}>
                  <Link href={categoryHref(locale, cat)} className="link-draw font-display font-semibold text-signal">
                    {cat.name[locale]}
                  </Link>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {line.brands.map((b) => (
                      <li key={b} dir="ltr" className="rounded-full bg-enamel/[0.08] px-3.5 py-1.5 font-display text-[0.95rem] font-medium ring-1 ring-enamel/10">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ExportsBoard />

      {/* How an enquiry works */}
      <section data-theme="light" aria-labelledby="how-title" className="py-24 md:py-32">
        <div className="shell">
          <h2 id="how-title" data-reveal="rise" className="display display-lg">
            {a.howTitle}
          </h2>
          <ol data-reveal-group className="mt-12 grid gap-3 md:grid-cols-3">
            {a.how.map((s, i) => (
              <li key={s.title} className="relative overflow-hidden rounded-[16px] bg-plinth p-6 md:p-8">
                <span aria-hidden className="display tabular absolute -end-2 -top-6 text-[7rem] leading-none text-ink/[0.06]">
                  {i + 1}
                </span>
                <span className="display tabular grid size-12 place-items-center rounded-full bg-signal text-[1.3rem] text-ink">{i + 1}</span>
                <h3 className="mt-5 font-display text-[1.3rem] font-semibold">{s.title}</h3>
                <p className="mt-2 max-w-[34ch] text-ink/75">{s.text}</p>
              </li>
            ))}
          </ol>

          <div data-reveal className="mt-14 grid items-center gap-6 rounded-[24px] bg-cobalt p-8 text-white md:grid-cols-[1fr_auto] md:p-12">
            <div>
              <h3 className="display display-md">{a.ctaTitle}</h3>
              <p className="mt-3 max-w-[48ch] text-white/80">{a.ctaText}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={whatsappLink(generalEnquiryMessage(locale))} target="_blank" rel="noopener noreferrer" className="btn btn-signal">
                <WhatsAppIcon className="size-5" />
                <span>{dict.common.enquireWhatsapp}</span>
              </a>
              <Link href={`/${locale}/contact`} className="btn btn-ink">
                {dict.nav.contact}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
