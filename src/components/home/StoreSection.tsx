import { Mail, MapPin, Phone, Smartphone } from "lucide-react";
import type { Locale } from "@/config/site";
import { generalEnquiryMessage, site, whatsappLink } from "@/config/site";
import type { Dictionary } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { BpMark } from "@/components/ui/Wordmark";
import { Swoosh } from "@/components/ui/Swoosh";
import { MapEmbed } from "./MapEmbed";

/**
 * Store block. The address is set like a Dubai street sign; details come
 * from the company profile's contact page.
 */
export function StoreSection({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const ar = locale === "ar";
  const a = site.address;
  const contacts = [
    { label: dict.contact.telephone, value: site.phone.display, href: site.phone.href, icon: Phone },
    { label: dict.contact.mobile, value: site.mobile.display, href: site.mobile.href, icon: Smartphone },
  ];
  return (
    <section data-theme="light" aria-labelledby="store-title" className="relative overflow-hidden bg-enamel">
      <Swoosh flip to="var(--color-night)" />
      <div className="shell pb-16 pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h2 id="store-title" data-reveal="rise" className="display display-lg">
              {dict.home.storeTitle}
            </h2>
            {/* Street-sign plate */}
            <div data-reveal className="mt-8 rounded-[14px] bg-cobalt p-2 text-white [--reveal-delay:150ms] shadow-[0_24px_50px_-24px_rgb(14_20_48/0.6)]">
              <div className="rounded-[10px] border-2 border-white/90 p-5 md:p-7">
                <div className="flex items-start justify-between gap-4 text-white/85">
                  <span>{ar ? `${a.areaAr}، ${a.cityAr}` : `${a.area}, ${a.city}`}</span>
                  <span dir={ar ? "ltr" : "rtl"} lang={ar ? "en" : "ar"}>
                    {ar ? a.street : a.streetAr}
                  </span>
                </div>
                <p className="display mt-3 text-[clamp(2.4rem,6vw,5rem)] leading-none">{ar ? a.streetAr : a.street}</p>
                <p className="mt-4 flex items-start gap-2 text-white/90">
                  <MapPin className="mt-1 size-4 shrink-0" aria-hidden />
                  <span>{ar ? `${a.buildingAr}، ${a.landmarkAr}` : `${a.building}, ${a.landmark}`}</span>
                </p>
              </div>
            </div>

            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              {contacts.map((c) => (
                <div key={c.label}>
                  <dt className="flex items-center gap-2 text-sm text-steel">
                    <c.icon className="size-4" aria-hidden />
                    {c.label}
                  </dt>
                  <dd className="mt-1">
                    <a href={c.href} className="link-draw display text-[clamp(1.4rem,2vw,1.9rem)]">
                      <span className="ltr-num tabular">{c.value}</span>
                    </a>
                  </dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="flex items-center gap-2 text-sm text-steel">
                  <Mail className="size-4" aria-hidden />
                  {dict.contact.email}
                </dt>
                <dd className="mt-1">
                  <a href={`mailto:${site.email}`} className="link-draw break-all font-display text-[1.15rem] font-semibold">
                    {site.email}
                  </a>
                </dd>
              </div>
            </dl>
            <div className="mt-10 flex flex-wrap gap-2">
              <a href={whatsappLink(generalEnquiryMessage(locale))} target="_blank" rel="noopener noreferrer" className="btn btn-signal">
                <WhatsAppIcon className="size-5" />
                <span>{dict.common.enquireWhatsapp}</span>
              </a>
              <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-line text-ink">
                <MapPin className="size-4" aria-hidden />
                <span>{dict.common.getDirections}</span>
              </a>
            </div>
          </div>
          <div className="relative">
            <MapEmbed title={dict.contact.mapTitle} className="h-full min-h-[26rem] rounded-[14px]" />
            <BpMark className="absolute -bottom-6 end-6 h-20 w-auto drop-shadow-[0_6px_10px_rgb(14_20_48/0.25)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
