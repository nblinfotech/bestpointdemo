import type { AdBanner } from "@/lib/admin/storage";

/**
 * Advert banners shown on the website before any are set in the admin panel.
 * Once the admin panel saves its own list, that list is used instead.
 */
export const defaultAds: AdBanner[] = [
  {
    id: "ad-assemble",
    style: "designed",
    label: { en: "Assemble your PC", ar: "جمّع جهازك" },
    title: { en: "Your dream gaming PC, built in Deira", ar: "جهاز الألعاب الذي تحلم به، يُجمّع في ديرة" },
    text: {
      en: "Pick every part, and our team assembles, tests and sets it up for you.",
      ar: "اختر كل قطعة، ويقوم فريقنا بالتجميع والاختبار والإعداد لك.",
    },
    cta: { en: "Start building", ar: "ابدأ التجميع" },
    link: "/assemble-your-pc",
    image: "/renders/best-point-custom-gaming-pc-front.svg",
    mobileImage: "",
    theme: "navy",
    placement: "home-top",
    active: true,
    starts: "",
    ends: "",
  },
  {
    id: "ad-cameras",
    style: "designed",
    label: { en: "New department", ar: "قسم جديد" },
    title: { en: "Cameras and CCTV now in store", ar: "الكاميرات وكاميرات المراقبة متوفرة الآن" },
    text: {
      en: "Mirrorless, vlogging and action cameras, plus CCTV for homes and shops.",
      ar: "كاميرات ميرورلس وفلوق وأكشن، وكاميرات مراقبة للمنازل والمحلات.",
    },
    cta: { en: "See cameras", ar: "شاهد الكاميرات" },
    link: "/cameras",
    image: "/renders/sony-alpha-7-iv-front.svg",
    mobileImage: "",
    theme: "yellow",
    placement: "home-middle",
    active: true,
    starts: "",
    ends: "",
  },
];
