import Link from "next/link";
import type { Locale } from "@/config/site";
import { site, whatsappLink, generalEnquiryMessage } from "@/config/site";
import { categoryHref, getCategories } from "@/data/catalog";
import type { Dictionary } from "@/lib/i18n";
import { Wordmark } from "@/components/ui/Wordmark";
import { Swoosh } from "@/components/ui/Swoosh";
import { SocialLinks } from "@/components/ui/SocialLinks";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const year = new Date().getFullYear();
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-ink pb-28 text-enamel md:pb-10">
      <Swoosh flip to="var(--color-enamel)" className="mb-16" />
      <div className="shell grid gap-12 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <p className="lede text-enamel/80">{dict.footer.tagline}</p>
          <a
            href={whatsappLink(generalEnquiryMessage(locale))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-signal mt-8"
          >
            {dict.common.enquireWhatsapp}
          </a>
          <h2 className="mb-3 mt-10 text-sm text-enamel/55">{dict.footer.follow}</h2>
          <SocialLinks />
        </div>
        <nav aria-label={dict.footer.departments}>
          <h2 className="mb-4 text-sm text-enamel/55">{dict.footer.departments}</h2>
          <ul className="grid gap-2">
            {getCategories().map((c) => (
              <li key={c.key}>
                <Link className="link-draw" href={categoryHref(locale, c)}>
                  {c.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={dict.footer.pages}>
          <h2 className="mb-4 text-sm text-enamel/55">{dict.footer.pages}</h2>
          <ul className="grid gap-2">
            <li><Link className="link-draw" href={`/${locale}`}>Best Point</Link></li>
            <li><Link className="link-draw" href={`/${locale}/products`}>{dict.nav.allProducts}</Link></li>
            <li><Link className="link-draw" href={`/${locale}/assemble-your-pc`}>{dict.nav.buildPc}</Link></li>
            <li><Link className="link-draw" href={`/${locale}/services`}>{dict.home.servicesTitle}</Link></li>
            <li><Link className="link-draw" href={`/${locale}/about`}>{dict.nav.about}</Link></li>
            <li><Link className="link-draw" href={`/${locale}/contact`}>{dict.nav.contact}</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 text-sm text-enamel/55">{dict.footer.store}</h2>
          <address className="grid gap-2 not-italic">
            <span>
              {locale === "ar"
                ? `${site.address.buildingAr}، ${site.address.landmarkAr}، ${site.address.streetAr}، ${site.address.areaAr}، ${site.address.cityAr}`
                : `${site.address.building}, ${site.address.landmark}, ${site.address.street}, ${site.address.area}, ${site.address.city}`}
            </span>
            {(locale === "ar" ? site.hours.ar || site.hours.en : site.hours.en) && (
              <span className="whitespace-pre-line text-enamel/75">{locale === "ar" ? site.hours.ar || site.hours.en : site.hours.en}</span>
            )}
            <a className="link-draw w-fit" href={site.phone.href}><span className="ltr-num tabular">{site.phone.display}</span></a>
            <a className="link-draw w-fit" href={site.mobile.href}><span className="ltr-num tabular">{site.mobile.display}</span></a>
            <a className="link-draw w-fit text-[0.9rem] [overflow-wrap:anywhere]" href={`mailto:${site.email}`}>{site.email}</a>
            <a className="link-draw w-fit text-signal-light" href={site.maps.directions} target="_blank" rel="noopener noreferrer">{dict.common.getDirections}</a>
          </address>
        </div>
      </div>

      <div className="shell mt-20" aria-hidden>
        <Wordmark tone="light" className="text-[clamp(3rem,11vw,10rem)]" />
      </div>

      <div className="shell mt-10 grid gap-3 border-t border-enamel/15 pt-6 text-sm text-enamel/60 md:grid-cols-[auto_1fr] md:gap-10">
        <p>© {year} {dict.footer.rights}</p>
      </div>
      <div className="shell mt-6 flex justify-center border-t border-enamel/10 py-5 text-xs text-enamel/55">
        <p>
          {dict.footer.developedBy}{" "}
          <bdi className="font-display font-semibold tracking-[0.18em] text-enamel/85">AVRQO</bdi>
        </p>
      </div>
    </footer>
  );
}
