import type { Localized } from "./types";

/**
 * Descriptions search engines show for pages that have no other summary.
 * Editable in the admin panel under "Website text".
 */
export const seoDescriptions: Record<"laptops" | "gaming" | "drones" | "cameras" | "printers" | "servers" | "pos" | "network" | "services" | "assemble" | "products", Localized> = {
  cameras: {
    en: "Cameras in Dubai: Sony and Canon mirrorless cameras, vlogging cameras, GoPro action cameras and Hikvision CCTV cameras for homes, shops and offices. Enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "كاميرات في دبي: كاميرات ميرورلس من سوني وكانون، وكاميرات فلوق، وكاميرات أكشن GoPro، وكاميرات مراقبة هيكفيجن للمنازل والمحلات والمكاتب. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  drones: {
    en: "DJI drones in Dubai: Mini 4 Pro, Air 3, Avata 2 FPV and Mavic 3 Pro camera drones for travel, content creation and professional work. Enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "درونز DJI في دبي: ميني 4 برو وإير 3 وأفاتا 2 FPV ومافيك 3 برو للسفر وصناعة المحتوى والأعمال الاحترافية. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  gaming: {
    en: "Gaming PCs built to order, gaming laptops and gaming monitors in Dubai. Assemble your PC and enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "أجهزة ألعاب تُجمّع حسب الطلب ولابتوب ألعاب وشاشات ألعاب في دبي. جمّع جهازك واستفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  laptops: {
    en: "Laptops and desktops in Dubai from HP, Lenovo, Asus, Dell, MSI, Apple and Acer. Enquire on WhatsApp at Best Point, Al Sabkha Road, Deira.",
    ar: "لابتوب وأجهزة كمبيوتر في دبي من HP ولينوفو وأسوس وديل وMSI وأبل وأيسر. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  servers: {
    en: "HP, Dell and Lenovo servers in Dubai with installation and configuration. Best Point, Al Sabkha Road, Deira.",
    ar: "خوادم HP وديل ولينوفو في دبي مع التركيب والإعداد. بست بوينت، شارع السبخة، ديرة.",
  },
  pos: {
    en: "POS systems in Dubai: terminals, receipt printers and barcode scanners from Epson, Pozer and Honeywell. Best Point, Deira.",
    ar: "أنظمة نقاط البيع في دبي: أجهزة كاشير وطابعات إيصالات وماسحات باركود من إبسون وبوزر وهانيويل. بست بوينت، ديرة.",
  },
  network: {
    en: "Network products in Dubai: D-Link, TP-Link, Ubiquiti, Mercusys and Huawei routers, switches and access points. Best Point, Deira.",
    ar: "منتجات الشبكات في دبي: راوترات وسويتشات ونقاط وصول دي-لينك وتي بي-لينك ويوبيكويتي وميركوسيس وهواوي. بست بوينت، ديرة.",
  },
  printers: {
    en: "Laser, ink tank and all-in-one printers in Dubai. Enquire on WhatsApp at Best Point Electronics Trading, Al Sabkha Road, Deira.",
    ar: "طابعات ليزر وخزان حبر ومتعددة الوظائف في دبي. استفسر عبر واتساب لدى بست بوينت، شارع السبخة، ديرة.",
  },
  services: {
    en: "Custom gaming PC builds, laptop and computer repair, server, network and POS installation, and IT consulting in Dubai. Best Point, Al Sabkha Road, Deira. Enquire on WhatsApp.",
    ar: "تجميع أجهزة كمبيوتر وألعاب مخصصة، وصيانة وإصلاح اللابتوب والكمبيوتر، وتركيب الخوادم والشبكات ونقاط البيع، واستشارات تقنية المعلومات في دبي. بست بوينت، شارع السبخة، ديرة.",
  },
  assemble: {
    en: "Assemble a custom gaming or workstation PC in Dubai: choose the processor, graphics card, memory, storage and lighting with live compatibility checks, then send your build on WhatsApp to Best Point, Deira.",
    ar: "جمّع جهاز كمبيوتر أو جهاز ألعاب مخصص في دبي: اختر المعالج وكرت الشاشة والذاكرة والتخزين والإضاءة مع فحص التوافق، ثم أرسل التجميعة عبر واتساب إلى بست بوينت، ديرة.",
  },
  products: {
    en: "Browse computers and gaming at Best Point, Al Sabkha Road, Deira, Dubai: laptops, desktops, gaming PCs, printers, servers, POS systems and network products.",
    ar: "تصفّح الكمبيوتر والألعاب في بست بوينت، شارع السبخة، ديرة، دبي: لابتوب وأجهزة كمبيوتر وأجهزة ألعاب وطابعات وخوادم وأنظمة نقاط بيع ومنتجات شبكات.",
  },
};
