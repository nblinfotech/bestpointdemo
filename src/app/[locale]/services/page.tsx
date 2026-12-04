import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, MapPin } from "lucide-react";
import { generalEnquiryMessage, site, whatsappLink, type Locale } from "@/config/site";
import { faqs, services } from "@/data/services";
import { getDictionary } from "@/lib/i18n";
import { breadcrumbJsonLd, faqJsonLd, pageMetadata, serviceJsonLd } from "@/lib/seo";
import { Swoosh } from "@/components/ui/Swoosh";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/services",
    title: dict.servicesPage.title,
    description:
      locale === "ar"
        ? "تجميع أجهزة كمبيوتر وألعاب مخصصة، وصيانة وإصلاح اللابتوب والكمبيوتر، وتركيب الخوادم والشبكات ونقاط البيع، واستشارات تقنية المعلومات في دبي. بست بوينت، شارع السبخة، ديرة."
        : "Custom gaming PC builds, laptop and computer repair, server, network and POS installation, and IT consulting in Dubai. Best Point, Al Sabkha Road, Deira. Enquire on WhatsApp.",
  });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const t = dict.servicesPage;
  const ar = locale === "ar";
  const ld = [
    breadcrumbJsonLd([
      { name: "Best Point", path: `/${locale}` },
      { name: dict.home.servicesTitle, path: `/${locale}/services` },
    ]),
    faqJsonLd(faqs, locale),
    ...serviceJsonLd(services, locale),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-14 pt-[calc(var(--header-h)+3rem)] text-enamel">
        <div aria-hidden className="pointer-events-none absolute -end-[10%] -top-[20%] size-[55vw] max-w-[44rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.45),transparent_65%)]" />
        <div className="shell relative">
          <h1 data-reveal="rise" className="display display-xl max-w-[14ch]">
            {t.title}
          </h1>
          <p data-reveal className="lede mt-6 max-w-[56ch] text-enamel/80 [--reveal-delay:150ms]">
            {t.intro}
          </p>
          <ul data-reveal-group className="mt-10 flex flex-wrap gap-2 [--reveal-delay:250ms]">
            {services.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="lift flex min-h-11 items-center rounded-full bg-enamel/10 px-4 text-sm font-semibold hover:bg-signal hover:text-ink">
                  {s.name[locale]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Swoosh to="var(--color-enamel)" className="-mt-px" />

      <section data-theme="light" className="shell grid gap-6 pb-20 pt-4">
        {services.map((s, i) => (
          <article
            key={s.id}
            id={s.id}
            data-reveal
            className="grid scroll-mt-28 gap-8 rounded-[12px] bg-plinth p-6 md:p-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]"
          >
            <div>
              <p className="tabular text-sm text-steel">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="display display-md mt-2">{s.name[locale]}</h2>
              <p className="lede mt-4 text-ink/80">{s.summary[locale]}</p>
              <p className="mt-4 text-ink/75">{s.body[locale]}</p>
              <div className="mt-7 flex flex-wrap gap-2">
                <a
                  href={whatsappLink(generalEnquiryMessage(locale, s.name[locale]), s.line ?? "general")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-signal"
                >
                  <WhatsAppIcon className="size-5" />
                  <span>{t.enquire}</span>
                </a>
                {s.href && (
                  <Link href={`/${locale}${s.href}`} className="btn btn-ink">
                    <span>{s.href === "/assemble-your-pc" ? dict.nav.buildPc : dict.nav.allProducts}</span>
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
                  </Link>
                )}
              </div>
            </div>
            <ul className="grid content-start gap-2 self-center">
              {s.points[locale].map((pt) => (
                <li key={pt} className="flex items-start gap-3 rounded-[8px] bg-enamel px-4 py-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cobalt text-white">
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                  <span className="font-medium">{pt}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <section data-theme="dark" data-adaptive aria-labelledby="faq-title" className="bg-ink py-20 text-enamel md:py-28">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <h2 id="faq-title" data-reveal="rise" className="display display-lg">
              {t.faqTitle}
            </h2>
            <div data-reveal className="mt-8 rounded-[10px] bg-enamel/[0.06] p-5 [--reveal-delay:150ms]">
              <p className="flex items-center gap-2 font-semibold">
                <MapPin className="size-4" aria-hidden />
                {t.visitTitle}
              </p>
              <p className="mt-2 text-enamel/75">{t.visitText}</p>
              <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="link-draw mt-3 inline-block text-signal-light">
                {dict.common.getDirections}
              </a>
            </div>
          </div>
          <div data-reveal-group className="divide-y divide-enamel/15 border-y border-enamel/15">
            {faqs.map((f) => (
              <details key={f.q.en} className="group py-1">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-[1.1rem] font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q[locale]}
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-enamel/10 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className={`pb-5 text-enamel/75 ${ar ? "leading-loose" : ""}`}>{f.a[locale]}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
