import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { site, whatsappLink, generalEnquiryMessage, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { WhatsAppComposer } from "@/components/products/WhatsAppComposer";
import { MapEmbed } from "@/components/home/MapEmbed";
import { socialLinks } from "@/components/ui/SocialLinks";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/contact",
    title: dict.nav.contact,
    description:
      locale === "ar"
        ? "اتصل ببست بوينت لتجارة الإلكترونيات في شارع السبخة، دبي: هاتف +971 4 228 2635، جوال وواتساب +971 56 546 4941، وواتساب تجميع الأجهزة +971 52 691 7673."
        : "Contact Best Point Electronics Trading on Al Sabkha Road, Deira, Dubai: telephone +971 4 228 2635, mobile and WhatsApp +971 56 546 4941, PC builds on WhatsApp +971 52 691 7673, email bestpointelectronics17@gmail.com.",
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const ar = locale === "ar";
  const lines = [
    { label: dict.contact.telephone, value: site.phone.display, href: site.phone.href },
    { label: dict.contact.mobile, value: site.mobile.display, href: site.mobile.href },
    { label: dict.contact.whatsapp, value: site.whatsapp.display, href: whatsappLink(generalEnquiryMessage(locale)), external: true },
    { label: dict.contact.pcWhatsapp, value: site.pcWhatsapp.display, href: whatsappLink(generalEnquiryMessage(locale, dict.builder.title), "pc"), external: true },
    { label: dict.contact.email, value: site.email, href: `mailto:${site.email}`, small: true },
  ];
  return (
    <>
      <section data-theme="light" className="pt-[calc(var(--header-h)+3rem)]">
        <div className="shell">
          <h1 className="display display-xl max-w-[10ch]">{dict.contact.title}</h1>
          <p className="lede mt-6 text-ink/80">{dict.contact.intro}</p>
        </div>
        <div className="shell mt-14 grid gap-12 pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <dl className="border-t-2 border-ink">
              {lines.map((l) => (
                <div key={l.label} className="grid gap-1 border-b border-[var(--line)] py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                  <dt className="text-steel">{l.label}</dt>
                  <dd>
                    <a
                      href={l.href}
                      {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`display link-draw ${"small" in l ? "break-all text-[clamp(1.05rem,1.8vw,1.5rem)]" : "text-[clamp(1.6rem,3.1vw,2.6rem)]"}`}
                    >
                      <span className="ltr-num tabular">{l.value}</span>
                    </a>
                  </dd>
                </div>
              ))}
              <div className="grid gap-1 border-b border-[var(--line)] py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="text-steel">{dict.contact.address}</dt>
                <dd>
                  <address className="not-italic">
                    <span className="display block text-[clamp(1.6rem,3.1vw,2.6rem)]">{ar ? site.address.streetAr : site.address.street}</span>
                    <span className="mt-1 block text-ink/75">
                      {ar
                        ? `${site.address.buildingAr}، ${site.address.landmarkAr}، ${site.address.areaAr}، ${site.address.cityAr}، ${site.address.countryNameAr}`
                        : `${site.address.building}, ${site.address.landmark}, ${site.address.area}, ${site.address.city}, ${site.address.countryName}`}
                    </span>
                  </address>
                  <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-5">
                    <MapPin className="size-4" aria-hidden />
                    <span>{dict.common.getDirections}</span>
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 border-b border-[var(--line)] py-5 sm:grid-cols-[10rem_1fr] sm:items-baseline">
                <dt className="text-steel">{dict.contact.follow}</dt>
                <dd className="flex flex-wrap gap-2">
                  {socialLinks.map(({ key, label, handle, href, Icon }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-12 items-center gap-3 rounded-[8px] bg-ink px-4 text-enamel transition-colors hover:bg-cobalt"
                    >
                      <Icon className="size-5" />
                      <span className="font-semibold">{label}</span>
                      <span className="text-sm text-enamel/60">{handle}</span>
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
          <WhatsAppComposer />
        </div>
      </section>
      <section data-theme="dark" className="bg-cobalt p-[var(--gutter)]" aria-label={dict.contact.mapTitle}>
        <MapEmbed title={dict.contact.mapTitle} className="h-[60vh]" />
      </section>
    </>
  );
}
