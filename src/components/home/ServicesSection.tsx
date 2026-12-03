import Link from "next/link";
import { ArrowUpRight, Headset, Lightbulb, Settings2, Wrench } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { Swoosh } from "@/components/ui/Swoosh";

const icons = [Headset, Settings2, Wrench, Lightbulb];

/** The four services from the company profile, on its cobalt "Services" page. */
export function ServicesSection({ dict, id = "services", locale }: { dict: Dictionary; id?: string; locale?: string }) {
  return (
    <section id={id} data-theme="dark" aria-labelledby={`${id}-title`} className="relative overflow-hidden bg-cobalt text-white">
      <div className="shell grid gap-12 pt-24 md:pt-32 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <h2 id={`${id}-title`} data-reveal="rise" className="display display-lg">
            {dict.home.servicesTitle}
          </h2>
          <p data-reveal className="lede mt-5 text-white/80 [--reveal-delay:150ms]">{dict.home.servicesIntro}</p>
          {locale && (
            <Link href={`/${locale}/services`} data-reveal className="btn btn-signal mt-8 [--reveal-delay:250ms]">
              <span>{dict.servicesPage.title}</span>
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          )}
        </div>
        <ul data-reveal-group className="grid gap-px overflow-hidden rounded-[14px] bg-white/15 sm:grid-cols-2">
          {dict.about.services.map((s, i) => {
            const Icon = icons[i];
            return (
              <li key={s.title} className="flex flex-col gap-4 bg-cobalt p-6 md:p-8">
                <span className="grid size-12 place-items-center rounded-full bg-white text-cobalt">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="display text-[1.45rem]">{s.title}</h3>
                <p className="text-white/80">{s.text}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <Swoosh className="mt-20" to="var(--color-night)" />
    </section>
  );
}
