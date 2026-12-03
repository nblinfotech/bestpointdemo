/**
 * Central business configuration.
 * Everything here is taken from the public business listing. Do not add
 * opening hours, statistics, policies or other claims that have not been
 * confirmed by the store.
 */
export const site = {
  name: "Best Point Electronics Trading",
  legalName: "Best Point Electronics Trading LLC",
  shortName: "Best Point",
  nameAr: "بست بوينت لتجارة الإلكترونيات",
  tagline: "Your trusted partner for all your technology needs",
  taglineAr: "شريكك الموثوق لكل احتياجاتك التقنية",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "bestpointelectronics17@gmail.com",
  address: {
    building: "Sheikh Amna Building, Shop No. 1",
    buildingAr: "بناية الشيخ آمنة، محل رقم 1",
    landmark: "Opposite Al Hashemi Hotel",
    landmarkAr: "مقابل فندق الهاشمي",
    street: "Al Sabkha Road",
    streetAr: "شارع السبخة",
    area: "Deira",
    areaAr: "ديرة",
    city: "Dubai",
    cityAr: "دبي",
    country: "AE",
    countryName: "United Arab Emirates",
    countryNameAr: "الإمارات العربية المتحدة",
  },
  phone: {
    display: "+971 4 228 2635",
    href: "tel:+97142282635",
  },
  mobile: {
    display: "+971 56 546 4941",
    href: "tel:+971565464941",
  },
  whatsapp: {
    number: "971565464941",
    display: "+971 56 546 4941",
  },
  maps: {
    directions:
      "https://www.google.com/maps/dir/?api=1&destination=Best+Point+Electronics+Trading%2C+Sheikh+Amna+Building%2C+Al+Sabkha+Road%2C+Deira%2C+Dubai",
    search:
      "https://www.google.com/maps/search/?api=1&query=Best+Point+Electronics+Trading%2C+Al+Sabkha+Road%2C+Deira%2C+Dubai",
    embed:
      "https://maps.google.com/maps?q=Best%20Point%20Electronics%20Trading%2C%20Sheikh%20Amna%20Building%2C%20Al%20Sabkha%20Road%2C%20Deira%2C%20Dubai&z=17&output=embed",
  },
  reference: "https://www.uaeshops.com/best-point-electronics-trading",
} as const;

export type Locale = "en" | "ar";

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsapp.number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function productEnquiryMessage(
  locale: Locale,
  productName: string,
  model: string,
) {
  return locale === "ar"
    ? `مرحباً بست بوينت لتجارة الإلكترونيات، أود الاستفسار عن ${productName} – ${model}. يرجى إرسال السعر ومدى التوفر.`
    : `Hello Best Point Electronics Trading, I would like to enquire about ${productName} – ${model}. Please share the price and availability.`;
}

export function generalEnquiryMessage(locale: Locale, topic?: string) {
  if (locale === "ar") {
    return topic
      ? `مرحباً بست بوينت لتجارة الإلكترونيات، لدي استفسار عن ${topic}.`
      : "مرحباً بست بوينت لتجارة الإلكترونيات، لدي استفسار.";
  }
  return topic
    ? `Hello Best Point Electronics Trading, I have an enquiry about ${topic}.`
    : "Hello Best Point Electronics Trading, I have an enquiry.";
}
