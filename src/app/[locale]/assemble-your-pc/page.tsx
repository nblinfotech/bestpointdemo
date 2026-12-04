import type { Metadata } from "next";
import { Cpu, Flame, MonitorCheck, Store } from "lucide-react";
import type { Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { PcBuilder } from "@/components/builder/PcBuilder";
import { Swoosh } from "@/components/ui/Swoosh";
import { AssembleHero } from "@/components/builder/AssembleHero";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/assemble-your-pc",
    title: locale === "ar" ? `${dict.builder.title} في دبي` : `${dict.builder.title} in Dubai`,
    description:
      locale === "ar"
        ? "جمّع جهاز كمبيوتر أو جهاز ألعاب مخصص في دبي: اختر المعالج وكرت الشاشة والذاكرة والتخزين والإضاءة مع فحص التوافق، ثم أرسل التجميعة عبر واتساب إلى بست بوينت، ديرة."
        : "Assemble a custom gaming or workstation PC in Dubai: choose the processor, graphics card, memory, storage and lighting with live compatibility checks, then send your build on WhatsApp to Best Point, Deira.",
  });
}

const infoIcons = [Cpu, Flame, MonitorCheck, Store];

export default async function AssembleYourPcPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const b = dict.builder;
  const ld = [
    breadcrumbJsonLd([
      { name: "Best Point", path: `/${locale}` },
      { name: b.title, path: `/${locale}/assemble-your-pc` },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: b.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-14 pt-[calc(var(--header-h)+3rem)] text-enamel">
        <div aria-hidden className="pointer-events-none absolute -end-[10%] -top-[20%] size-[55vw] max-w-[44rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.45),transparent_65%)]" />
        <div aria-hidden className="pointer-events-none absolute bottom-[-30%] start-[25%] size-[40vw] max-w-[30rem] rounded-full bg-[radial-gradient(circle,rgb(255_211_26/0.14),transparent_65%)]" />
        <div className="shell relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div>
            <h1 data-reveal="rise" className="display display-xl max-w-[12ch]">
              {b.title}
            </h1>
            <p data-reveal className="lede mt-6 max-w-[52ch] text-enamel/80 [--reveal-delay:150ms]">
              {b.intro}
            </p>
          </div>
          <div className="mx-auto w-full max-w-[34rem]">
            <AssembleHero labels={b.heroLabels} checked={b.checked} />
          </div>
          <ol data-reveal-group className="grid gap-3 md:grid-cols-3 lg:col-span-2 [--reveal-delay:250ms]">
            {b.steps.map((s, i) => (
              <li key={s.title} className="rounded-[12px] bg-enamel/[0.06] p-5 ring-1 ring-enamel/10">
                <p className="tabular text-sm font-semibold text-signal">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-2 font-display text-lg font-semibold">{s.title}</p>
                <p className="mt-1.5 text-sm text-enamel/70">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Swoosh to="var(--color-enamel)" className="-mt-px" />

      <section data-theme="light" className="pt-6">
        <PcBuilder />
      </section>

      <section data-theme="dark" data-adaptive aria-labelledby="included-title" className="bg-ink py-20 text-enamel md:py-28">
        <div className="shell">
          <h2 id="included-title" data-reveal="rise" className="display display-lg max-w-[18ch]">
            {b.infoTitle}
          </h2>
          <ul data-reveal-group className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {b.info.map((it, i) => {
              const Icon = infoIcons[i];
              return (
                <li key={it.title} className="rounded-[12px] bg-enamel/[0.06] p-6">
                  <span className="grid size-11 place-items-center rounded-full bg-signal text-ink">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <p className="mt-4 font-display text-lg font-semibold">{it.title}</p>
                  <p className="mt-2 text-sm text-enamel/70">{it.text}</p>
                </li>
              );
            })}
          </ul>

          <div className="mt-20 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <h2 data-reveal="rise" className="display display-md">
              {b.faqTitle}
            </h2>
            <div className="divide-y divide-enamel/15 border-y border-enamel/15">
              {b.faq.map((f) => (
                <details key={f.q} className="group py-1">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-[1.05rem] font-semibold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-enamel/10 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-enamel/75">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
