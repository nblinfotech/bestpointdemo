import { MapPin, Phone, Smartphone } from "lucide-react";
import type { Locale } from "@/config/site";
import { generalEnquiryMessage, site, whatsappLink } from "@/config/site";
import type { Dictionary } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { MapEmbed } from "./MapEmbed";

/**
 * Store block styled after Dubai's blue street signs: the street name is
 * the headline. Only facts from the public listing are shown.
 */
export function StoreSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const ar = locale === "ar";
  const contacts = [
    { label: dict.contact.telephone, value: site.phone.display, href: site.phone.href, icon: Phone },
    { label: dict.contact.mobile, value: site.mobile.display, href: site.mobile.href, icon: Smartphone },
  ];
  return (
    <section data-theme="dark" aria-labelledby="store-title" className="relative overflow-hidden bg-cobalt text-enamel">
      <div className="shell pb-10 pt-24 md:pt-32">
        <div className="relative rounded-[10px] border-[3px] border-enamel p-6 md:p-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <p className="text-enamel/80">{ar ? `${site.address.areaAr}، ${site.address.cityAr}` : `${site.address.area}, ${site.address.city}`}</p>
            <p className="text-enamel/80" dir={ar ? "ltr" : "rtl"} lang={ar ? "en" : "ar"}>
              {ar ? "Naif Road" : "شارع نايف"}
            </p>
          </div>
          <h2 id="store-title" className="display mt-4 text-[clamp(4.5rem,17vw,19rem)] leading-[0.8] rtl:text-[clamp(3.5rem,12vw,12rem)]">
            {ar ? site.address.streetAr : site.address.street}
          </h2>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <p className="sr-only">{dict.home.storeTitle}</p>
            <p className="lede max-w-[40ch] text-enamel/90">{dict.home.storeIntro}</p>
            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              {contacts.map((c) => (
                <div key={c.label}>
                  <dt className="flex items-center gap-2 text-sm text-enamel/70">
                    <c.icon className="size-4" aria-hidden />
                    {c.label}
                  </dt>
                  <dd className="mt-1">
                    <a href={c.href} className="link-draw display text-[clamp(1.9rem,3vw,2.8rem)] [font-family:var(--font-display)] rtl:text-[1.9rem]">
                      <span className="ltr-num tabular">{c.value}</span>
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-2">
              <a href={whatsappLink(generalEnquiryMessage(locale))} target="_blank" rel="noopener noreferrer" className="btn btn-signal">
                <WhatsAppIcon className="size-5" />
                <span>{dict.common.enquireWhatsapp}</span>
              </a>
              <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-line on-dark text-enamel">
                <MapPin className="size-4" aria-hidden />
                <span>{dict.common.getDirections}</span>
              </a>
            </div>
          </div>
          <MapEmbed title={dict.contact.mapTitle} />
        </div>
      </div>
    </section>
  );
}
