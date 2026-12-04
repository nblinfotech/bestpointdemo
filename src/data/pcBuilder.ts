import type { Localized } from "./types";

/**
 * Parts for the "Assemble your PC" builder. These are choices a customer can
 * ask for; the store confirms parts, price and availability on WhatsApp and
 * may suggest equivalents. Edit this file to match what the store can supply.
 *
 * Numbers used for guidance (watts, cooling need, performance scores) are
 * rough tiers for the live estimates, not benchmarks.
 */

const L = (en: string, ar: string = en): Localized => ({ en, ar });

export type Badge = "recommended" | "value" | "top";
export type Platform = "intel" | "amd";

export type PartOption = {
  id: string;
  name: Localized;
  /** Key specs, shown under the name. */
  specs: Localized;
  /** Who it suits, in a few words. */
  hint?: Localized;
  badge?: Badge;
  /** CPU and motherboard platform; GPU maker for filtering. */
  platform?: Platform;
  maker?: "nvidia" | "amd" | "intel";
  /** Typical power draw under load, in watts (CPU and GPU). */
  watts?: number;
  /** CPU cooling need 1–3, cooler capacity 1–3. */
  heat?: 1 | 2 | 3;
  cooling?: 1 | 2 | 3;
  /** Power supply rating in watts. */
  capacity?: number;
  /** Graphics tier per resolution, 0–100. */
  perf?: { p1080: number; p1440: number; p4k: number };
  /** CPU tiers 0–100. */
  gaming?: number;
  multi?: number;
  /** Memory size, for the creator estimate. */
  gb?: number;
  color?: "black" | "white";
  wifi?: boolean;
  /** Lighting colours, three stops; empty means lighting off. */
  glow?: string[];
  /** "None" choice for optional categories. */
  none?: boolean;
};

export type CategoryKey =
  | "cpu"
  | "board"
  | "cooler"
  | "ram"
  | "gpu"
  | "storage"
  | "psu"
  | "case"
  | "lighting"
  | "addons"
  | "os"
  | "monitor"
  | "peripherals"
  | "headset"
  | "budget";

export type GroupKey = "hardware" | "personal" | "software" | "accessories" | "details";

export type PartCategory = {
  key: CategoryKey;
  group: GroupKey;
  multi?: boolean;
  filters?: { id: string; match: (o: PartOption) => boolean }[];
  options: PartOption[];
};

export const categories: PartCategory[] = [
  {
    key: "cpu",
    group: "hardware",
    filters: [
      { id: "all", match: () => true },
      { id: "intel", match: (o) => o.platform === "intel" },
      { id: "amd", match: (o) => o.platform === "amd" },
    ],
    options: [
      {
        id: "r5-9600x",
        name: L("AMD Ryzen 5 9600X"),
        specs: L("6 cores, 12 threads, up to 5.4 GHz", "6 أنوية، 12 مساراً، حتى 5.4 جيجاهرتز"),
        hint: L("Entry gaming and everyday use", "ألعاب للمبتدئين واستخدام يومي"),
        badge: "value",
        platform: "amd",
        watts: 90,
        heat: 1,
        gaming: 72,
        multi: 45,
      },
      {
        id: "r7-9800x3d",
        name: L("AMD Ryzen 7 9800X3D"),
        specs: L("8 cores, 16 threads, up to 5.2 GHz, 3D V-Cache", "8 أنوية، 16 مساراً، حتى 5.2 جيجاهرتز، ذاكرة 3D V-Cache"),
        hint: L("One of the fastest gaming processors", "من أسرع معالجات الألعاب"),
        badge: "recommended",
        platform: "amd",
        watts: 120,
        heat: 2,
        gaming: 98,
        multi: 70,
      },
      {
        id: "r9-9950x3d",
        name: L("AMD Ryzen 9 9950X3D"),
        specs: L("16 cores, 32 threads, up to 5.7 GHz, 3D V-Cache", "16 نواة، 32 مساراً، حتى 5.7 جيجاهرتز، ذاكرة 3D V-Cache"),
        hint: L("Top gaming plus heavy creative work", "أعلى أداء للألعاب مع أعمال إبداعية ثقيلة"),
        badge: "top",
        platform: "amd",
        watts: 200,
        heat: 3,
        gaming: 97,
        multi: 96,
      },
      {
        id: "u5-245k",
        name: L("Intel Core Ultra 5 245K"),
        specs: L("14 cores, 14 threads, up to 5.2 GHz", "14 نواة، 14 مساراً، حتى 5.2 جيجاهرتز"),
        hint: L("Strong all-rounder for 1080p and 1440p", "متوازن وقوي لدقة 1080p و1440p"),
        platform: "intel",
        watts: 160,
        heat: 2,
        gaming: 78,
        multi: 62,
      },
      {
        id: "u7-265k",
        name: L("Intel Core Ultra 7 265K"),
        specs: L("20 cores, 20 threads, up to 5.5 GHz", "20 نواة، 20 مساراً، حتى 5.5 جيجاهرتز"),
        hint: L("Gaming while streaming and editing", "ألعاب مع البث والمونتاج"),
        platform: "intel",
        watts: 250,
        heat: 3,
        gaming: 84,
        multi: 84,
      },
      {
        id: "u9-285k",
        name: L("Intel Core Ultra 9 285K"),
        specs: L("24 cores, 24 threads, up to 5.7 GHz", "24 نواة، 24 مساراً، حتى 5.7 جيجاهرتز"),
        hint: L("3D, rendering and workstation tasks", "ثلاثي الأبعاد والرندر ومهام محطات العمل"),
        platform: "intel",
        watts: 250,
        heat: 3,
        gaming: 86,
        multi: 95,
      },
    ],
  },
  {
    key: "board",
    group: "hardware",
    options: [
      {
        id: "b850m-ds3h",
        name: L("Gigabyte B850M DS3H"),
        specs: L("AM5, DDR5, micro-ATX, no Wi-Fi", "AM5، DDR5، micro-ATX، بدون واي فاي"),
        hint: L("Simple and reliable", "بسيطة وموثوقة"),
        platform: "amd",
        wifi: false,
      },
      {
        id: "b850-gaming-plus",
        name: L("MSI B850 Gaming Plus WIFI"),
        specs: L("AM5, DDR5, Wi-Fi 7, PCIe 5.0 M.2", "AM5، DDR5، واي فاي 7، M.2 PCIe 5.0"),
        hint: L("Best value for Ryzen", "أفضل قيمة لمعالجات رايزن"),
        badge: "value",
        platform: "amd",
        wifi: true,
      },
      {
        id: "x870-tuf",
        name: L("ASUS TUF Gaming X870-Plus WIFI"),
        specs: L("AM5, DDR5, Wi-Fi 7, USB4", "AM5، DDR5، واي فاي 7، USB4"),
        hint: L("Room to upgrade, strong power delivery", "مجال للترقية وتغذية كهربائية قوية"),
        badge: "recommended",
        platform: "amd",
        wifi: true,
      },
      {
        id: "x870e-hero",
        name: L("ASUS ROG Crosshair X870E Hero"),
        specs: L("AM5, DDR5, Wi-Fi 7, USB4, 5 x M.2", "AM5، DDR5، واي فاي 7، USB4، خمس منافذ M.2"),
        hint: L("Flagship board for top Ryzen builds", "لوحة رائدة لأقوى تجميعات رايزن"),
        badge: "top",
        platform: "amd",
        wifi: true,
      },
      {
        id: "b860m-ds3h",
        name: L("Gigabyte B860M DS3H"),
        specs: L("LGA1851, DDR5, micro-ATX, no Wi-Fi", "LGA1851، DDR5، micro-ATX، بدون واي فاي"),
        hint: L("Simple and reliable", "بسيطة وموثوقة"),
        platform: "intel",
        wifi: false,
      },
      {
        id: "b860-pro",
        name: L("MSI PRO B860-P WIFI"),
        specs: L("LGA1851, DDR5, Wi-Fi 6E", "LGA1851، DDR5، واي فاي 6E"),
        hint: L("Best value for Core Ultra", "أفضل قيمة لمعالجات كور ألترا"),
        badge: "value",
        platform: "intel",
        wifi: true,
      },
      {
        id: "z890-tuf",
        name: L("ASUS TUF Gaming Z890-Plus WIFI"),
        specs: L("LGA1851, DDR5, Wi-Fi 7, Thunderbolt 4", "LGA1851، DDR5، واي فاي 7، Thunderbolt 4"),
        hint: L("Overclocking and plenty of ports", "كسر سرعة ومنافذ كثيرة"),
        badge: "recommended",
        platform: "intel",
        wifi: true,
      },
      {
        id: "z890-hero",
        name: L("ASUS ROG Maximus Z890 Hero"),
        specs: L("LGA1851, DDR5, Wi-Fi 7, Thunderbolt 5", "LGA1851، DDR5، واي فاي 7، Thunderbolt 5"),
        hint: L("Flagship board for top Intel builds", "لوحة رائدة لأقوى تجميعات إنتل"),
        badge: "top",
        platform: "intel",
        wifi: true,
      },
    ],
  },
  {
    key: "cooler",
    group: "hardware",
    options: [
      {
        id: "ak400",
        name: L("DeepCool AK400"),
        specs: L("Single-tower air cooler, 120 mm fan", "مبرد هوائي ببرج واحد، مروحة 120 مم"),
        hint: L("Quiet cooling for 6 to 8 core processors", "تبريد هادئ لمعالجات 6 إلى 8 أنوية"),
        cooling: 1,
      },
      {
        id: "ak620",
        name: L("DeepCool AK620 Digital"),
        specs: L("Dual-tower air cooler, temperature display", "مبرد هوائي ببرجين، شاشة حرارة"),
        hint: L("Strong air cooling, no pump", "تبريد هوائي قوي بدون مضخة"),
        badge: "value",
        cooling: 2,
      },
      {
        id: "kraken-240",
        name: L("NZXT Kraken 240 RGB"),
        specs: L("240 mm liquid cooler, LCD pump display", "مبرد مائي 240 مم، شاشة LCD على المضخة"),
        hint: L("Clean look with a custom screen", "مظهر أنيق مع شاشة قابلة للتخصيص"),
        cooling: 2,
      },
      {
        id: "lf3-360",
        name: L("Arctic Liquid Freezer III 360 A-RGB"),
        specs: L("360 mm liquid cooler, 3 x 120 mm fans", "مبرد مائي 360 مم، ثلاث مراوح 120 مم"),
        hint: L("For Ultra 7, Ultra 9 and Ryzen 9", "لمعالجات ألترا 7 وألترا 9 ورايزن 9"),
        badge: "top",
        cooling: 3,
      },
    ],
  },
  {
    key: "ram",
    group: "hardware",
    options: [
      {
        id: "16",
        name: L("16 GB Kingston FURY Beast"),
        specs: L("DDR5-6000, 2 x 8 GB", "DDR5-6000، 2 × 8 جيجا"),
        hint: L("Office, study and light gaming", "المكتب والدراسة والألعاب الخفيفة"),
        gb: 16,
      },
      {
        id: "32",
        name: L("32 GB Corsair Vengeance RGB"),
        specs: L("DDR5-6000, 2 x 16 GB", "DDR5-6000، 2 × 16 جيجا"),
        hint: L("The sweet spot for gaming", "الخيار الأمثل للألعاب"),
        badge: "recommended",
        gb: 32,
      },
      {
        id: "64",
        name: L("64 GB G.Skill Trident Z5 RGB"),
        specs: L("DDR5-6000, 2 x 32 GB", "DDR5-6000، 2 × 32 جيجا"),
        hint: L("Video editing and streaming", "مونتاج الفيديو والبث"),
        gb: 64,
      },
      {
        id: "96",
        name: L("96 GB Corsair Vengeance"),
        specs: L("DDR5-6000, 2 x 48 GB", "DDR5-6000، 2 × 48 جيجا"),
        hint: L("3D, CAD and large projects", "ثلاثي الأبعاد والهندسة والمشاريع الكبيرة"),
        badge: "top",
        gb: 96,
      },
    ],
  },
  {
    key: "gpu",
    group: "hardware",
    filters: [
      { id: "all", match: () => true },
      { id: "nvidia", match: (o) => o.maker === "nvidia" },
      { id: "amd", match: (o) => o.maker === "amd" },
    ],
    options: [
      {
        id: "igpu",
        name: L("Integrated graphics", "رسومات مدمجة"),
        specs: L("Uses the processor's built-in graphics", "يستخدم رسومات المعالج المدمجة"),
        hint: L("Office and study, no gaming", "للمكتب والدراسة، بدون ألعاب"),
        watts: 0,
        perf: { p1080: 12, p1440: 6, p4k: 2 },
      },
      {
        id: "rtx-5060",
        name: L("NVIDIA GeForce RTX 5060"),
        specs: L("8 GB GDDR7, DLSS 4", "8 جيجا GDDR7، DLSS 4"),
        hint: L("1080p gaming at high settings", "ألعاب 1080p بإعدادات عالية"),
        maker: "nvidia",
        watts: 145,
        perf: { p1080: 72, p1440: 52, p4k: 26 },
      },
      {
        id: "rtx-5060ti",
        name: L("NVIDIA GeForce RTX 5060 Ti"),
        specs: L("16 GB GDDR7, DLSS 4", "16 جيجا GDDR7، DLSS 4"),
        hint: L("1080p maxed, 1440p high", "1080p بأعلى إعدادات و1440p عالية"),
        badge: "value",
        maker: "nvidia",
        watts: 180,
        perf: { p1080: 80, p1440: 62, p4k: 34 },
      },
      {
        id: "rtx-5070",
        name: L("NVIDIA GeForce RTX 5070"),
        specs: L("12 GB GDDR7, DLSS 4", "12 جيجا GDDR7، DLSS 4"),
        hint: L("1440p gaming", "ألعاب 1440p"),
        maker: "nvidia",
        watts: 250,
        perf: { p1080: 88, p1440: 74, p4k: 46 },
      },
      {
        id: "rx-9070xt",
        name: L("AMD Radeon RX 9070 XT"),
        specs: L("16 GB GDDR6, FSR 4", "16 جيجا GDDR6، FSR 4"),
        hint: L("Fast 1440p, good 4K", "1440p سريعة و4K جيدة"),
        maker: "amd",
        watts: 304,
        perf: { p1080: 92, p1440: 82, p4k: 58 },
      },
      {
        id: "rtx-5070ti",
        name: L("NVIDIA GeForce RTX 5070 Ti"),
        specs: L("16 GB GDDR7, DLSS 4", "16 جيجا GDDR7، DLSS 4"),
        hint: L("1440p maxed, 4K high", "1440p بأعلى إعدادات و4K عالية"),
        badge: "recommended",
        maker: "nvidia",
        watts: 300,
        perf: { p1080: 94, p1440: 86, p4k: 62 },
      },
      {
        id: "rtx-5080",
        name: L("NVIDIA GeForce RTX 5080"),
        specs: L("16 GB GDDR7, DLSS 4", "16 جيجا GDDR7، DLSS 4"),
        hint: L("4K gaming and creative work", "ألعاب 4K وأعمال إبداعية"),
        maker: "nvidia",
        watts: 360,
        perf: { p1080: 97, p1440: 92, p4k: 74 },
      },
      {
        id: "rtx-5090",
        name: L("NVIDIA GeForce RTX 5090"),
        specs: L("32 GB GDDR7, DLSS 4", "32 جيجا GDDR7، DLSS 4"),
        hint: L("No compromises at 4K", "بلا تنازلات في دقة 4K"),
        badge: "top",
        maker: "nvidia",
        watts: 575,
        perf: { p1080: 100, p1440: 98, p4k: 92 },
      },
    ],
  },
  {
    key: "storage",
    group: "hardware",
    options: [
      {
        id: "1tb",
        name: L("1 TB Samsung 990 EVO Plus"),
        specs: L("NVMe PCIe 4.0, up to 7,250 MB/s", "NVMe PCIe 4.0، حتى 7,250 ميجابايت/ث"),
        hint: L("Windows plus a few big games", "ويندوز مع بعض الألعاب الكبيرة"),
      },
      {
        id: "2tb",
        name: L("2 TB Samsung 990 PRO"),
        specs: L("NVMe PCIe 4.0, up to 7,450 MB/s", "NVMe PCIe 4.0، حتى 7,450 ميجابايت/ث"),
        hint: L("Room for a full game library", "مساحة لمكتبة ألعاب كاملة"),
        badge: "recommended",
      },
      {
        id: "4tb",
        name: L("4 TB WD Black SN850X"),
        specs: L("NVMe PCIe 4.0, up to 7,300 MB/s", "NVMe PCIe 4.0، حتى 7,300 ميجابايت/ث"),
        hint: L("Large libraries and video projects", "مكتبات كبيرة ومشاريع فيديو"),
        badge: "top",
      },
      {
        id: "2tb-hdd",
        name: L("2 TB Samsung 990 PRO + 4 TB Seagate BarraCuda", "2 تيرا Samsung 990 PRO + 4 تيرا Seagate BarraCuda"),
        specs: L("NVMe SSD plus 7,200 rpm hard drive", "SSD NVMe مع قرص صلب 7,200 دورة/د"),
        hint: L("Fast system drive plus cheap bulk storage", "قرص نظام سريع مع تخزين كبير اقتصادي"),
      },
    ],
  },
  {
    key: "psu",
    group: "hardware",
    options: [
      { id: "650", name: L("Corsair RM650e"), specs: L("650 W, 80 Plus Gold, fully modular", "650 واط، 80 Plus Gold، كابلات قابلة للفصل"), capacity: 650 },
      { id: "750", name: L("Corsair RM750e"), specs: L("750 W, 80 Plus Gold, ATX 3.1", "750 واط، 80 Plus Gold، ATX 3.1"), capacity: 750, badge: "value" },
      { id: "850", name: L("Corsair RM850x"), specs: L("850 W, 80 Plus Gold, ATX 3.1", "850 واط، 80 Plus Gold، ATX 3.1"), capacity: 850, badge: "recommended" },
      { id: "1000", name: L("Corsair RM1000x"), specs: L("1000 W, 80 Plus Gold, ATX 3.1", "1000 واط، 80 Plus Gold، ATX 3.1"), capacity: 1000 },
      { id: "1500", name: L("Corsair HX1500i"), specs: L("1500 W, 80 Plus Platinum, ATX 3.1", "1500 واط، 80 Plus Platinum، ATX 3.1"), capacity: 1500, badge: "top" },
    ],
  },
  {
    key: "case",
    group: "hardware",
    filters: [
      { id: "all", match: () => true },
      { id: "black", match: (o) => o.color === "black" },
      { id: "white", match: (o) => o.color === "white" },
    ],
    options: [
      {
        id: "lancool-216-black",
        name: L("Lian Li Lancool 216, black", "Lian Li Lancool 216، أسود"),
        specs: L("Mid tower, mesh front, 2 x 160 mm fans", "برج متوسط، واجهة شبكية، مروحتان 160 مم"),
        hint: L("Excellent airflow", "تدفق هواء ممتاز"),
        badge: "value",
        color: "black",
      },
      {
        id: "lancool-216-white",
        name: L("Lian Li Lancool 216, white", "Lian Li Lancool 216، أبيض"),
        specs: L("Mid tower, mesh front, 2 x 160 mm fans", "برج متوسط، واجهة شبكية، مروحتان 160 مم"),
        hint: L("Excellent airflow", "تدفق هواء ممتاز"),
        color: "white",
      },
      {
        id: "o11-evo-black",
        name: L("Lian Li O11 Dynamic EVO, black", "Lian Li O11 Dynamic EVO، أسود"),
        specs: L("Dual chamber, panoramic tempered glass", "حجرتان، زجاج مقوّى بانورامي"),
        hint: L("Show-off build with room for liquid cooling", "تجميعة للعرض مع مساحة للتبريد المائي"),
        color: "black",
      },
      {
        id: "o11-evo-white",
        name: L("Lian Li O11 Dynamic EVO, white", "Lian Li O11 Dynamic EVO، أبيض"),
        specs: L("Dual chamber, panoramic tempered glass", "حجرتان، زجاج مقوّى بانورامي"),
        hint: L("Show-off build with room for liquid cooling", "تجميعة للعرض مع مساحة للتبريد المائي"),
        badge: "recommended",
        color: "white",
      },
    ],
  },
  {
    key: "lighting",
    group: "personal",
    options: [
      { id: "blue", name: L("Ocean blue", "أزرق محيطي"), specs: L("Blue to cyan", "من الأزرق إلى السماوي"), glow: ["#2440F0", "#3FD0FF", "#7FE7FF"], badge: "recommended" },
      { id: "gold", name: L("Signal yellow", "أصفر لامع"), specs: L("Warm yellow and amber", "أصفر دافئ وكهرماني"), glow: ["#FF8A3D", "#FFD31A", "#FFF1A8"] },
      { id: "rainbow", name: L("Rainbow wave", "موجة قوس قزح"), specs: L("Cycling colours", "ألوان متغيرة"), glow: ["#FF3D6E", "#3FD0FF", "#FFD31A"] },
      { id: "white", name: L("Pure white", "أبيض نقي"), specs: L("Clean white light", "إضاءة بيضاء ناصعة"), glow: ["#DDE6FF", "#FFFFFF", "#DDE6FF"] },
      { id: "off", name: L("Lighting off", "بدون إضاءة"), specs: L("No RGB, all dark", "بدون RGB، مظهر داكن"), glow: [] },
    ],
  },
  {
    key: "addons",
    group: "personal",
    multi: true,
    options: [
      { id: "fans", name: L("3 extra RGB fans", "3 مراوح RGB إضافية"), specs: L("120 mm, synced to your lighting", "120 مم، متزامنة مع إضاءتك") },
      { id: "cables", name: L("Sleeved cable kit", "طقم كابلات مغلفة"), specs: L("Neat, braided cables in black or white", "كابلات مضفّرة ومرتبة بالأسود أو الأبيض") },
      { id: "wifi-card", name: L("Wi-Fi 7 and Bluetooth card", "بطاقة واي فاي 7 وبلوتوث"), specs: L("For motherboards without Wi-Fi", "للوحات الأم بدون واي فاي") },
    ],
  },
  {
    key: "os",
    group: "software",
    options: [
      {
        id: "win11-home",
        name: L("Windows 11 Home"),
        specs: L("Installed, activated, drivers and updates done", "مثبّت ومفعّل مع التعريفات والتحديثات"),
        badge: "recommended",
      },
      {
        id: "win11-pro",
        name: L("Windows 11 Pro"),
        specs: L("Adds BitLocker, Remote Desktop and domain join", "يضيف BitLocker وسطح المكتب البعيد والانضمام إلى النطاق"),
        hint: L("For business use", "للاستخدام في الأعمال"),
      },
      {
        id: "none",
        name: L("No operating system", "بدون نظام تشغيل"),
        specs: L("Bring your own licence", "استخدم ترخيصك الخاص"),
        none: true,
      },
    ],
  },
  {
    key: "monitor",
    group: "accessories",
    options: [
      { id: "none", name: L("No monitor", "بدون شاشة"), specs: L("I already have one", "لدي شاشة بالفعل"), none: true },
      { id: "m24", name: L("24\" Full HD gaming monitor", "شاشة ألعاب 24 إنش Full HD"), specs: L("1920 x 1080, 180 Hz, IPS", "1920 × 1080، 180 هرتز، IPS") },
      { id: "m27", name: L("27\" QHD gaming monitor", "شاشة ألعاب 27 إنش QHD"), specs: L("2560 x 1440, 180 Hz, IPS", "2560 × 1440، 180 هرتز، IPS"), badge: "recommended" },
      { id: "m27oled", name: L("27\" QHD OLED gaming monitor", "شاشة ألعاب 27 إنش QHD OLED"), specs: L("2560 x 1440, 360 Hz, 0.03 ms", "2560 × 1440، 360 هرتز، 0.03 مللي ثانية"), badge: "top" },
      { id: "m32", name: L("32\" 4K gaming monitor", "شاشة ألعاب 32 إنش 4K"), specs: L("3840 x 2160, 160 Hz, IPS", "3840 × 2160، 160 هرتز، IPS") },
    ],
  },
  {
    key: "peripherals",
    group: "accessories",
    options: [
      { id: "none", name: L("No keyboard and mouse", "بدون لوحة مفاتيح وماوس"), specs: L("I already have them", "لدي بالفعل"), none: true },
      { id: "basic", name: L("Keyboard and mouse set", "طقم لوحة مفاتيح وماوس"), specs: L("Wired, full size, quiet keys", "سلكي، حجم كامل، مفاتيح هادئة") },
      { id: "rgb-mech", name: L("RGB mechanical keyboard and gaming mouse", "لوحة مفاتيح ميكانيكية RGB وماوس ألعاب"), specs: L("Hot-swap switches, 26,000 DPI mouse", "مفاتيح قابلة للتبديل، ماوس 26,000 DPI"), badge: "recommended" },
      { id: "wireless", name: L("Wireless 75% keyboard and mouse", "لوحة مفاتيح 75% وماوس لاسلكيان"), specs: L("2.4 GHz and Bluetooth, rechargeable", "2.4 جيجاهرتز وبلوتوث، قابلة للشحن") },
    ],
  },
  {
    key: "headset",
    group: "accessories",
    options: [
      { id: "none", name: L("No headset", "بدون سماعة"), specs: L("I already have one", "لدي سماعة بالفعل"), none: true },
      { id: "wired", name: L("Gaming headset", "سماعة ألعاب"), specs: L("Wired, 7.1 virtual surround, detachable mic", "سلكية، صوت محيطي افتراضي 7.1، مايك قابل للفصل"), badge: "value" },
      { id: "wireless", name: L("Wireless gaming headset", "سماعة ألعاب لاسلكية"), specs: L("2.4 GHz and Bluetooth, up to 50 hours", "2.4 جيجاهرتز وبلوتوث، حتى 50 ساعة") },
    ],
  },
  {
    key: "budget",
    group: "details",
    options: [
      { id: "lt4", name: L("Under AED 4,000", "أقل من 4,000 درهم"), specs: L("") },
      { id: "4-7", name: L("AED 4,000 to 7,000", "4,000 إلى 7,000 درهم"), specs: L("") },
      { id: "7-12", name: L("AED 7,000 to 12,000", "7,000 إلى 12,000 درهم"), specs: L("") },
      { id: "12p", name: L("AED 12,000 and above", "12,000 درهم فأكثر"), specs: L("") },
      { id: "unsure", name: L("Not sure yet", "لم أحدد بعد"), specs: L("") },
    ],
  },
];

export type Build = Record<CategoryKey, string[]>;

export type Preset = {
  id: string;
  name: Localized;
  tagline: Localized;
  build: Build;
};

const base = {
  lighting: ["blue"],
  addons: [],
  os: ["win11-home"],
  monitor: ["none"],
  peripherals: ["none"],
  headset: ["none"],
  budget: ["unsure"],
};

/** Ready builds to start from. */
export const presets: Preset[] = [
  {
    id: "starter",
    name: L("1080p Starter", "المبتدئ 1080p"),
    tagline: L("Esports and popular games at high settings", "ألعاب الرياضات الإلكترونية والألعاب الشائعة بإعدادات عالية"),
    build: {
      ...base,
      cpu: ["r5-9600x"],
      board: ["b850-gaming-plus"],
      cooler: ["ak400"],
      ram: ["16"],
      gpu: ["rtx-5060ti"],
      storage: ["1tb"],
      psu: ["650"],
      case: ["lancool-216-black"],
      budget: ["4-7"],
    },
  },
  {
    id: "pro",
    name: L("1440p Pro", "المحترف 1440p"),
    tagline: L("High refresh 1440p in the latest games", "ألعاب حديثة بدقة 1440p وتردد عالٍ"),
    build: {
      ...base,
      cpu: ["r7-9800x3d"],
      board: ["x870-tuf"],
      cooler: ["ak620"],
      ram: ["32"],
      gpu: ["rtx-5070ti"],
      storage: ["2tb"],
      psu: ["850"],
      case: ["o11-evo-white"],
      monitor: ["m27"],
      peripherals: ["rgb-mech"],
      budget: ["7-12"],
    },
  },
  {
    id: "creator",
    name: L("4K Creator", "المبدع 4K"),
    tagline: L("4K gaming, video editing and 3D", "ألعاب 4K ومونتاج فيديو وثلاثي الأبعاد"),
    build: {
      ...base,
      cpu: ["u9-285k"],
      board: ["z890-tuf"],
      cooler: ["lf3-360"],
      ram: ["64"],
      gpu: ["rtx-5080"],
      storage: ["4tb"],
      psu: ["1000"],
      case: ["o11-evo-black"],
      os: ["win11-pro"],
      monitor: ["m32"],
      peripherals: ["wireless"],
      headset: ["wireless"],
      budget: ["12p"],
    },
  },
];

export const defaultBuild: Build = presets[1].build;

export function getCategory(key: CategoryKey) {
  return categories.find((c) => c.key === key)!;
}

export function pick(build: Build, key: CategoryKey): PartOption | undefined {
  const id = build[key]?.[0];
  return getCategory(key).options.find((o) => o.id === id);
}

/** Estimated full-load draw and the power supply size we would fit. */
export function powerEstimate(build: Build) {
  const cpu = pick(build, "cpu")?.watts ?? 120;
  const gpu = pick(build, "gpu")?.watts ?? 0;
  const draw = cpu + gpu + 90;
  const recommended = Math.max(650, Math.ceil((draw * 1.35) / 50) * 50);
  return { draw, recommended };
}

export type Notice = { tone: "ok" | "auto" | "warn"; code: string; fix?: { key: CategoryKey; id: string } };

/**
 * Keeps the build valid after every change and explains what happened:
 * the motherboard follows the processor's platform, and the power supply
 * steps up when the parts need more power.
 */
export function normalize(next: Build, changed?: CategoryKey): { build: Build; notices: Notice[] } {
  const build = { ...next };
  const notices: Notice[] = [];
  const cpu = pick(build, "cpu");

  const board = pick(build, "board");
  if (cpu && board?.platform !== cpu.platform) {
    const boards = getCategory("board").options.filter((o) => o.platform === cpu.platform);
    const replacement = boards.find((o) => o.badge === "recommended") ?? boards[0];
    build.board = [replacement.id];
    if (changed === "cpu") notices.push({ tone: "auto", code: "board" });
  }

  const { recommended } = powerEstimate(build);
  const psu = pick(build, "psu");
  if ((psu?.capacity ?? 0) < recommended) {
    const fit = getCategory("psu").options.find((o) => (o.capacity ?? 0) >= recommended);
    if (fit) {
      build.psu = [fit.id];
      notices.push({ tone: "auto", code: "psu" });
    }
  }

  const cooler = pick(build, "cooler");
  if (cpu && (cooler?.cooling ?? 0) < (cpu.heat ?? 1)) {
    const better = getCategory("cooler").options.find((o) => (o.cooling ?? 0) >= (cpu.heat ?? 1));
    notices.push({ tone: "warn", code: "cooler", fix: better && { key: "cooler", id: better.id } });
  }

  const hasWifi = pick(build, "board")?.wifi || build.addons?.includes("wifi-card");
  if (!hasWifi) notices.push({ tone: "warn", code: "wifi", fix: { key: "addons", id: "wifi-card" } });

  if (!notices.some((n) => n.tone === "warn")) notices.push({ tone: "ok", code: "compatible" });
  return { build, notices };
}

/** Rough tiers for the performance panel, 0–100. */
export function performance(build: Build) {
  const gpu = pick(build, "gpu")?.perf ?? { p1080: 10, p1440: 5, p4k: 2 };
  const cpuGaming = pick(build, "cpu")?.gaming ?? 60;
  const blend = (g: number) => Math.round(Math.min(100, g * 0.85 + cpuGaming * 0.15 * (g / 100) + (g > 20 ? 2 : 0)));
  const ramGb = pick(build, "ram")?.gb ?? 16;
  const ramScore = ramGb >= 96 ? 100 : ramGb >= 64 ? 90 : ramGb >= 32 ? 72 : 45;
  const creator = Math.round((pick(build, "cpu")?.multi ?? 50) * 0.6 + ramScore * 0.2 + gpu.p4k * 0.2);
  return { p1080: blend(gpu.p1080), p1440: blend(gpu.p1440), p4k: blend(gpu.p4k), creator };
}

export function tierOf(score: number): "max" | "high" | "medium" | "low" | "none" {
  if (score >= 88) return "max";
  if (score >= 70) return "high";
  if (score >= 50) return "medium";
  if (score >= 28) return "low";
  return "none";
}
