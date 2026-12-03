import type { Localized } from "./types";

/**
 * Options for the "Configure your PC" builder. These are the choices a
 * customer can ask for; the store confirms parts, price and availability
 * on WhatsApp. Edit this list to match what the store can supply.
 */
export type BuilderOption = { id: string; label: Localized; detail?: Localized };
export type BuilderGroup = {
  key: "use" | "cpu" | "gpu" | "ram" | "storage" | "case" | "extras" | "budget";
  multi?: boolean;
  options: BuilderOption[];
};

const L = (en: string, ar: string): Localized => ({ en, ar });

export const builderGroups: BuilderGroup[] = [
  {
    key: "use",
    options: [
      { id: "gaming", label: L("Gaming", "الألعاب"), detail: L("1080p to 4K play", "لعب من 1080p حتى 4K") },
      { id: "creator", label: L("Streaming & editing", "البث والمونتاج"), detail: L("Video, design, 3D", "فيديو وتصميم وثلاثي الأبعاد") },
      { id: "office", label: L("Office & study", "المكتب والدراسة"), detail: L("Documents, browsing, calls", "مستندات وتصفح ومكالمات") },
      { id: "workstation", label: L("Workstation", "محطة عمل"), detail: L("CAD, engineering, AI", "هندسة وتصميم وذكاء اصطناعي") },
    ],
  },
  {
    key: "cpu",
    options: [
      { id: "i5", label: L("Intel Core i5-14400F", "إنتل كور i5-14400F") },
      { id: "i7", label: L("Intel Core i7-14700F", "إنتل كور i7-14700F") },
      { id: "i9", label: L("Intel Core i9-14900K", "إنتل كور i9-14900K") },
      { id: "r5", label: L("AMD Ryzen 5 7600", "AMD رايزن 5 7600") },
      { id: "r7", label: L("AMD Ryzen 7 7800X3D", "AMD رايزن 7 7800X3D") },
      { id: "r9", label: L("AMD Ryzen 9 7950X", "AMD رايزن 9 7950X") },
    ],
  },
  {
    key: "gpu",
    options: [
      { id: "igpu", label: L("Integrated graphics", "رسومات مدمجة"), detail: L("Office and study", "للمكتب والدراسة") },
      { id: "4060", label: L("NVIDIA RTX 4060 8 GB", "NVIDIA RTX 4060 8 جيجا"), detail: L("1080p gaming", "ألعاب 1080p") },
      { id: "4070s", label: L("NVIDIA RTX 4070 Super 12 GB", "NVIDIA RTX 4070 Super 12 جيجا"), detail: L("1440p gaming", "ألعاب 1440p") },
      { id: "4080s", label: L("NVIDIA RTX 4080 Super 16 GB", "NVIDIA RTX 4080 Super 16 جيجا"), detail: L("4K gaming", "ألعاب 4K") },
      { id: "4090", label: L("NVIDIA RTX 4090 24 GB", "NVIDIA RTX 4090 24 جيجا"), detail: L("No compromises", "بلا تنازلات") },
      { id: "7800xt", label: L("AMD Radeon RX 7800 XT 16 GB", "AMD راديون RX 7800 XT 16 جيجا"), detail: L("1440p gaming", "ألعاب 1440p") },
    ],
  },
  {
    key: "ram",
    options: [
      { id: "16", label: L("16 GB DDR5", "16 جيجا DDR5") },
      { id: "32", label: L("32 GB DDR5", "32 جيجا DDR5") },
      { id: "64", label: L("64 GB DDR5", "64 جيجا DDR5") },
    ],
  },
  {
    key: "storage",
    options: [
      { id: "512", label: L("512 GB NVMe SSD", "512 جيجا NVMe SSD") },
      { id: "1tb", label: L("1 TB NVMe SSD", "1 تيرا NVMe SSD") },
      { id: "2tb", label: L("2 TB NVMe SSD", "2 تيرا NVMe SSD") },
      { id: "2tb-hdd", label: L("1 TB SSD + 2 TB HDD", "1 تيرا SSD + 2 تيرا HDD") },
    ],
  },
  {
    key: "case",
    options: [
      { id: "black-rgb", label: L("Black, RGB fans", "أسود مع مراوح RGB") },
      { id: "white-rgb", label: L("White, RGB fans", "أبيض مع مراوح RGB") },
      { id: "black-plain", label: L("Black, no lighting", "أسود بدون إضاءة") },
    ],
  },
  {
    key: "extras",
    multi: true,
    options: [
      { id: "monitor", label: L("Gaming monitor", "شاشة ألعاب") },
      { id: "keyboard", label: L("Keyboard and mouse", "لوحة مفاتيح وماوس") },
      { id: "headset", label: L("Headset", "سماعة رأس") },
      { id: "windows", label: L("Windows 11 installed", "تثبيت ويندوز 11") },
      { id: "wifi", label: L("Wi-Fi and Bluetooth", "واي فاي وبلوتوث") },
    ],
  },
  {
    key: "budget",
    options: [
      { id: "lt3", label: L("Under AED 3,000", "أقل من 3,000 درهم") },
      { id: "3-5", label: L("AED 3,000 to 5,000", "3,000 إلى 5,000 درهم") },
      { id: "5-8", label: L("AED 5,000 to 8,000", "5,000 إلى 8,000 درهم") },
      { id: "8p", label: L("AED 8,000 and above", "8,000 درهم فأكثر") },
      { id: "unsure", label: L("Not sure yet", "لم أحدد بعد") },
    ],
  },
];

/** A sensible starting build: a 1440p gaming PC. */
export const defaultBuild: Record<string, string[]> = {
  use: ["gaming"],
  cpu: ["i7"],
  gpu: ["4070s"],
  ram: ["32"],
  storage: ["1tb"],
  case: ["black-rgb"],
  extras: [],
  budget: ["unsure"],
};
