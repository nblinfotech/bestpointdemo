import Link from "next/link";
import type { Metadata } from "next";
import { site, type Locale } from "@/config/site";
import { categoryHref, getCategories } from "@/data/catalog";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Wordmark } from "@/components/ui/Wordmark";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/about", title: dict.nav.about, description: dict.about.lead });
}

const boards = ["bg-[#d6def8] text-ink", "bg-[#d3eef2] text-ink", "bg-plinth text-ink", "bg-[#f7e6a6] text-ink", "bg-ink text-enamel", "bg-[#1b2352] text-enamel", "bg-cobalt text-enamel"];
const swatches = [
  { name: "Enamel", hex: "#EEF0EC", cls: "bg-enamel shadow-[inset_0_0_0_1px_var(--line)]" },
  { name: "Ink", hex: "#0E1430", cls: "bg-ink" },
  { name: "Cobalt", hex: "#2440F0", cls: "bg-cobalt" },
  { name: "Signal", hex: "#FFD31A", cls: "bg-signal" },
  { name: "Steel", hex: "#69728A", cls: "bg-steel" },
];

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const a = dict.about;
  return (
    <>
      <section data-theme="light" className="pt-[calc(var(--header-h)+3rem)]">
        <div className="shell">
          <p className="text-steel">{dict.nav.about}</p>
          <h1 className="display display-xl mt-3 max-w-[11ch]">{a.title}</h1>
          <div className="mt-12 grid gap-8 border-t-2 border-ink pt-8 md:grid-cols-[1fr_1fr] md:gap-16">
            <p className="display display-sm max-w-[22ch] normal-case leading-[1.02]">{a.lead}</p>
            <div className="grid gap-5 text-lg text-ink/85">
              {a.body.map((b) => (
                <p key={b} className="max-w-[52ch]">
                  {b}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-theme="light" aria-labelledby="range-title" className="py-24 md:py-32">
        <div className="shell">
          <h2 id="range-title" className="display display-md">
            {a.rangeTitle}
          </h2>
          {/* A row of shop signs, one per department */}
          <ul className="mt-10 grid grid-cols-2 gap-1.5 md:grid-cols-4 lg:grid-cols-7">
            {getCategories().map((c, i) => (
              <li key={c.key}>
                <Link href={categoryHref(locale, c)} className={`group flex aspect-[3/4] flex-col justify-between rounded-[4px] p-4 transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-2 ${boards[i]}`}>
                  <span className="size-3 rounded-full bg-signal" aria-hidden />
                  <span className="display text-[clamp(1.6rem,2.4vw,2.4rem)]">{c.name[locale]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-theme="dark" aria-labelledby="how-title" className="bg-ink py-24 text-enamel md:py-32">
        <div className="shell">
          <h2 id="how-title" className="display display-md">
            {a.howTitle}
          </h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[4px] bg-enamel/15 md:grid-cols-3">
            {a.how.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-4 bg-ink p-6 md:min-h-80 md:p-8">
                <span className="display tabular text-[5rem] text-signal">{i + 1}</span>
                <h3 className="display text-[2.2rem]">{s.title}</h3>
                <p className="max-w-[32ch] text-enamel/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-theme="light" aria-labelledby="identity-title" className="py-24 md:py-32">
        <div className="shell grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <Wordmark className="text-[clamp(4rem,14vw,12rem)]" />
            <ul className="mt-10 grid grid-cols-5 gap-2">
              {swatches.map((s) => (
                <li key={s.name}>
                  <span className={`block aspect-square rounded-[4px] ${s.cls}`} aria-hidden />
                  <span className="mt-2 block text-sm font-semibold">{s.name}</span>
                  <span className="tabular block text-xs text-steel">{s.hex}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 id="identity-title" className="sr-only">
              Best Point
            </h2>
            <p className="max-w-[46ch] border-s-4 border-signal ps-4 text-ink/80">{a.identityNote}</p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link href={`/${locale}/contact`} className="btn btn-ink">
                {dict.nav.contact}
              </Link>
              <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-line text-ink">
                <span>{dict.common.getDirections}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
