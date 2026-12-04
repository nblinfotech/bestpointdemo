import type { Localized, LocalizedList } from "./types";

/**
 * Services offered by Best Point, written for people searching in Dubai.
 * Each entry feeds the /services page and the store's structured data, so
 * keep every claim here something the store actually does.
 */
export type Service = {
  id: string;
  name: Localized;
  /** Short line used in lists and structured data. */
  summary: Localized;
  body: Localized;
  points: LocalizedList;
  /** Where the call to action goes inside the site, if anywhere. */
  href?: string;
  /** PC builds use the separate WhatsApp line. */
  line?: "general" | "pc";
};

const L = (en: string, ar: string): Localized => ({ en, ar });

export const services: Service[] = [
  {
    id: "custom-pc",
    name: L("Custom PC building in Dubai", "تجميع أجهزة كمبيوتر مخصصة في دبي"),
    summary: L(
      "Gaming, editing and office PCs assembled to your specification and tested before handover.",
      "أجهزة ألعاب ومونتاج ومكتب تُجمّع حسب مواصفاتك وتُختبر قبل التسليم.",
    ),
    body: L(
      "Tell us what you play or work on and your budget. We suggest the processor, graphics card, memory, storage and case, assemble the PC in our Deira store, install Windows and drivers, and test it before you collect it.",
      "أخبرنا بما تلعبه أو تعمل عليه وبميزانيتك. نقترح المعالج وكرت الشاشة والذاكرة والتخزين والكيس، ونجمّع الجهاز في متجرنا في ديرة، ونثبّت ويندوز والتعريفات، ونختبره قبل أن تستلمه.",
    ),
    points: {
      en: ["Gaming PCs for 1080p, 1440p and 4K", "Workstations for editing, design and CAD", "Office and study PCs", "Upgrades to an existing PC"],
      ar: ["أجهزة ألعاب لدقة 1080p و1440p و4K", "محطات عمل للمونتاج والتصميم والهندسة", "أجهزة للمكتب والدراسة", "ترقية جهاز موجود"],
    },
    href: "/assemble-your-pc",
    line: "pc",
  },
  {
    id: "repair",
    name: L("Laptop and computer maintenance and repair", "صيانة وإصلاح اللابتوب والكمبيوتر"),
    summary: L(
      "Our technicians maintain and repair laptops, desktops, printers and network equipment to keep you running.",
      "فنيونا يصونون ويصلحون اللابتوب وأجهزة الكمبيوتر والطابعات ومعدات الشبكات لتستمر أعمالك.",
    ),
    body: L(
      "Bring the device to our store on Al Sabkha Road, Deira, or message us on WhatsApp with the problem. We check it, explain the fix and the cost before any work starts, and keep downtime to a minimum for businesses.",
      "أحضر الجهاز إلى متجرنا في شارع السبخة، ديرة، أو راسلنا عبر واتساب بالمشكلة. نفحصه ونشرح الإصلاح والتكلفة قبل بدء أي عمل، ونقلّل وقت التوقف للشركات.",
    ),
    points: {
      en: ["Laptop and desktop servicing", "Printer maintenance", "Server and network equipment maintenance", "Upgrades: memory, SSD, Windows"],
      ar: ["صيانة اللابتوب والكمبيوتر", "صيانة الطابعات", "صيانة الخوادم ومعدات الشبكات", "ترقيات: الذاكرة وSSD وويندوز"],
    },
  },
  {
    id: "installation",
    name: L("Installation and configuration", "التركيب والإعداد"),
    summary: L(
      "Servers, office networks, Wi-Fi, POS systems and printers installed and configured for your business in Dubai.",
      "تركيب وإعداد الخوادم وشبكات المكاتب والواي فاي وأنظمة نقاط البيع والطابعات لعملك في دبي.",
    ),
    body: L(
      "We install and configure the equipment we supply so it works together from day one: HP, Dell and Lenovo servers, D-Link, TP-Link, Ubiquiti and Huawei networks, Epson and Pozer POS systems, and office printers.",
      "نركّب ونعدّ المعدات التي نوفرها لتعمل معاً من اليوم الأول: خوادم HP وديل ولينوفو، وشبكات دي-لينك وتي بي-لينك ويوبيكويتي وهواوي، وأنظمة نقاط بيع إبسون وبوزر، وطابعات المكاتب.",
    ),
    points: {
      en: ["Server installation and setup", "Office network and Wi-Fi setup", "POS system installation for shops and restaurants", "Printer and scanner setup"],
      ar: ["تركيب وإعداد الخوادم", "إعداد شبكة المكتب والواي فاي", "تركيب أنظمة نقاط البيع للمحلات والمطاعم", "إعداد الطابعات والماسحات"],
    },
  },
  {
    id: "consulting",
    name: L("IT consulting for businesses", "استشارات تقنية المعلومات للشركات"),
    summary: L(
      "Advice on the right laptops, servers, networks and POS for your business, so you buy once and buy right.",
      "نصيحة حول اللابتوب والخوادم والشبكات ونقاط البيع المناسبة لعملك، لتشتري مرة واحدة وبشكل صحيح.",
    ),
    body: L(
      "Opening an office or a shop, or upgrading old equipment? Our team helps you plan the hardware and network, compares options across brands and quotes everything together.",
      "تفتتح مكتباً أو محلاً، أو تحدّث معدات قديمة؟ فريقنا يساعدك في تخطيط الأجهزة والشبكة، ويقارن الخيارات بين الماركات ويقدّم عرض سعر شامل.",
    ),
    points: {
      en: ["New office and shop set-ups", "Hardware refresh planning", "Brand and model comparisons", "One quote for the whole project"],
      ar: ["تجهيز المكاتب والمحلات الجديدة", "تخطيط تحديث الأجهزة", "مقارنة الماركات والموديلات", "عرض سعر واحد للمشروع كاملاً"],
    },
  },
  {
    id: "sales",
    name: L("Computer sales, support and export", "مبيعات ودعم وتصدير الكمبيوتر"),
    summary: L(
      "Laptops, desktops, printers, servers, POS and network products from leading brands, with export to the Middle East and Africa.",
      "لابتوب وأجهزة كمبيوتر وطابعات وخوادم ونقاط بيع ومنتجات شبكات من أشهر الماركات، مع التصدير إلى الشرق الأوسط وأفريقيا.",
    ),
    body: L(
      "Our Deira showroom carries HP, Lenovo, Asus, Dell, MSI, Apple, Acer, Epson, Canon, Ricoh, Brother and more. We advise on the right model, support you after the sale, and handle export orders from Dubai.",
      "تضم صالة عرضنا في ديرة HP ولينوفو وأسوس وديل وMSI وأبل وأيسر وإبسون وكانون وريكو وبراذر وغيرها. ننصحك بالموديل المناسب، وندعمك بعد البيع، وننفّذ طلبات التصدير من دبي.",
    ),
    points: {
      en: ["Laptops and desktops", "Printers and consumables", "Servers, POS and networking", "Export orders from Dubai"],
      ar: ["لابتوب وأجهزة كمبيوتر", "طابعات ومستلزماتها", "خوادم ونقاط بيع وشبكات", "طلبات التصدير من دبي"],
    },
    href: "/products",
  },
];

export type Faq = { q: Localized; a: Localized };

export const faqs: Faq[] = [
  {
    q: L("Where is Best Point Electronics in Dubai?", "أين يقع بست بوينت للإلكترونيات في دبي؟"),
    a: L(
      "Sheikh Amna Building, Shop No. 1, opposite Al Hashemi Hotel, Al Sabkha Road, Deira, Dubai.",
      "بناية الشيخ آمنة، محل رقم 1، مقابل فندق الهاشمي، شارع السبخة، ديرة، دبي.",
    ),
  },
  {
    q: L("Can you build a custom gaming PC in Dubai?", "هل تجمّعون أجهزة ألعاب مخصصة في دبي؟"),
    a: L(
      "Yes. Choose your parts on our Assemble your PC page or tell us your games and budget on WhatsApp. We assemble and test the PC in our Deira store.",
      "نعم. اختر القطع من صفحة جمّع جهازك أو أخبرنا بألعابك وميزانيتك عبر واتساب. نجمّع الجهاز ونختبره في متجرنا في ديرة.",
    ),
  },
  {
    q: L("Do you repair laptops and computers?", "هل تصلحون اللابتوب وأجهزة الكمبيوتر؟"),
    a: L(
      "Yes. Our technicians maintain and repair laptops, desktops, printers and network equipment. Bring the device to the store or message us on WhatsApp first.",
      "نعم. فنيونا يصونون ويصلحون اللابتوب وأجهزة الكمبيوتر والطابعات ومعدات الشبكات. أحضر الجهاز إلى المتجر أو راسلنا عبر واتساب أولاً.",
    ),
  },
  {
    q: L("Do you install servers, networks and POS systems for businesses?", "هل تركّبون الخوادم والشبكات وأنظمة نقاط البيع للشركات؟"),
    a: L(
      "Yes. We install and configure servers, office networks and Wi-Fi, POS systems and printers for offices, shops and restaurants in Dubai.",
      "نعم. نركّب ونعدّ الخوادم وشبكات المكاتب والواي فاي وأنظمة نقاط البيع والطابعات للمكاتب والمحلات والمطاعم في دبي.",
    ),
  },
  {
    q: L("How do I get a price?", "كيف أحصل على السعر؟"),
    a: L(
      "Tap WhatsApp on any product or service. The product name and model are added to the message, and the store replies with the price and availability.",
      "اضغط واتساب على أي منتج أو خدمة. يُضاف اسم المنتج والموديل إلى الرسالة، ويرد المتجر بالسعر ومدى التوفر.",
    ),
  },
  {
    q: L("Do you export outside the UAE?", "هل تصدّرون خارج الإمارات؟"),
    a: L(
      "Yes. We export to countries across the Middle East and Africa. Send your list on WhatsApp for an export quote.",
      "نعم. نصدّر إلى دول في الشرق الأوسط وأفريقيا. أرسل قائمتك عبر واتساب للحصول على عرض سعر للتصدير.",
    ),
  },
];
