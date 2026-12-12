import { siteContent } from "@/lib/server/site-content";
import type { Metadata } from "next";
import { Cpu, Mail, MapPin, Phone, Smartphone } from "lucide-react";
import { Swoosh } from "@/components/ui/Swoosh";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { site, whatsappLink, generalEnquiryMessage, type Locale } from "@/config/site";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { WhatsAppComposer } from "@/components/products/WhatsAppComposer";
import { MapEmbed } from "@/components/home/MapEmbed";
import { getSocialLinks } from "@/components/ui/SocialLinks";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/contact",
    title: dict.nav.contact,
    description:
      locale === "ar"
        ? `اتصل ب${site.nameAr} في ${site.address.streetAr}، ${site.address.cityAr}: هاتف ${site.phone.display}، جوال ${site.mobile.display}، واتساب ${site.whatsapp.display}، وواتساب تجميع الأجهزة ${site.pcWhatsapp.display}.`
        : `Contact ${site.name} on ${site.address.street}, ${site.address.area}, ${site.address.city}: telephone ${site.phone.display}, mobile ${site.mobile.display}, WhatsApp ${site.whatsapp.display}, PC builds on WhatsApp ${site.pcWhatsapp.display}, email ${site.email}.`,
  });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  await siteContent();
  const { locale } = (await params) as { locale: Locale };
  const dict = getDictionary(locale);
  const c = dict.contact;
  const ar = locale === "ar";
  const tiles = [
    { label: c.quickCall, value: site.phone.display, href: site.phone.href, Icon: Phone, tone: "bg-enamel/[0.06] hover:bg-cobalt" },
    { label: c.quickMobile, value: site.mobile.display, href: site.mobile.href, Icon: Smartphone, tone: "bg-enamel/[0.06] hover:bg-cobalt" },
    {
      label: c.quickWhatsapp,
      value: site.whatsapp.display,
      href: whatsappLink(generalEnquiryMessage(locale)),
      Icon: WhatsAppIcon,
      external: true,
      tone: "bg-signal text-ink hover:bg-signal-light",
    },
    {
      label: c.quickPc,
      value: site.pcWhatsapp.display,
      href: whatsappLink(generalEnquiryMessage(locale, dict.builder.title), "pc"),
      Icon: Cpu,
      external: true,
      tone: "bg-enamel/[0.06] hover:bg-cobalt",
    },
    { label: c.quickEmail, value: site.email, href: `mailto:${site.email}`, Icon: Mail, tone: "bg-enamel/[0.06] hover:bg-cobalt", small: true },
  ];

  return (
    <>
      <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-16 pt-[calc(var(--header-h)+3rem)] text-enamel">
        <div aria-hidden className="pointer-events-none absolute -end-[10%] -top-[25%] size-[60vw] max-w-[48rem] rounded-full bg-[radial-gradient(circle,rgb(36_64_240/0.45),transparent_65%)]" />
        <div className="shell relative">
          <p data-reveal="fade" className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.14em] text-signal">
            <span className="h-px w-8 bg-signal/60" aria-hidden />
            {c.eyebrow}
          </p>
          <h1 data-reveal="rise" className="display display-xl mt-5 max-w-[12ch] [--reveal-delay:100ms]">
            {c.title}
          </h1>
          <p data-reveal className="lede mt-6 max-w-[56ch] text-enamel/80 [--reveal-delay:250ms]">
            {c.intro}
          </p>

          <ul data-reveal-group className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.45fr)] [--reveal-delay:300ms]">
            {tiles.map(({ label, value, href, Icon, external, tone, small }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`lift group flex h-full flex-col justify-between gap-8 rounded-[18px] p-5 ring-1 ring-enamel/10 ${tone}`}
                >
                  <span className="grid size-11 place-items-center rounded-full bg-current/10">
                    <Icon className="size-5" />
                  </span>
                  <span className="grid gap-1">
                    <span className="text-sm opacity-75">{label}</span>
                    <span className={`ltr-num tabular font-display font-semibold ${small ? "text-[0.98rem] [overflow-wrap:anywhere]" : "text-[1.15rem]"}`}>{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Swoosh to="var(--color-enamel)" className="-mt-px" />

      <section data-theme="light" className="pb-24 pt-6">
        <div className="shell grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div data-reveal className="overflow-hidden rounded-[20px] bg-plinth">
            <MapEmbed title={c.mapTitle} className="h-[22rem]" />
            <div className="grid gap-6 p-6 md:p-8">
              <div>
                <h2 className="display display-sm">{c.visitTitle}</h2>
                <address className="mt-4 not-italic">
                  <span className="display block text-[clamp(1.6rem,3vw,2.4rem)]">{ar ? site.address.streetAr : site.address.street}</span>
                  <span className="mt-1 block text-ink/75">
                    {ar
                      ? `${site.address.buildingAr}، ${site.address.landmarkAr}، ${site.address.areaAr}، ${site.address.cityAr}، ${site.address.countryNameAr}`
                      : `${site.address.building}, ${site.address.landmark}, ${site.address.area}, ${site.address.city}, ${site.address.countryName}`}
                  </span>
                </address>
                {(ar ? site.hours.ar || site.hours.en : site.hours.en) && (
                  <p className="mt-4 whitespace-pre-line font-semibold">{ar ? site.hours.ar || site.hours.en : site.hours.en}</p>
                )}
                <p className="mt-4 max-w-[52ch] text-ink/70">{c.visitText}</p>
                <a href={site.maps.directions} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-6">
                  <MapPin className="size-4" aria-hidden />
                  <span>{dict.common.getDirections}</span>
                </a>
              </div>
              <div className="border-t border-[var(--line)] pt-6">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-steel">{c.follow}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {getSocialLinks().map(({ key, label, handle, href, Icon }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lift flex min-h-12 items-center gap-3 rounded-[10px] bg-ink px-4 text-enamel hover:bg-cobalt"
                    >
                      <Icon className="size-5" />
                      <span className="font-semibold">{label}</span>
                      <span className="text-sm text-enamel/60">{handle}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div data-reveal className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start [--reveal-delay:150ms]">
            <WhatsAppComposer />
          </div>
        </div>
      </section>
    </>
  );
}
