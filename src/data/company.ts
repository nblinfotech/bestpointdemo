/**
 * Facts from the Best Point company profile (2025). Kept separate from the
 * catalogue so they can be edited without touching product data.
 */
export const brandsByLine = [
  { key: "laptops", brands: ["HP", "Lenovo", "Asus", "Dell", "MSI", "Apple", "Acer"] },
  { key: "printers", brands: ["HP", "Epson", "Ricoh", "Canon", "Brother"] },
  { key: "servers", brands: ["HP", "Dell", "Lenovo"] },
  { key: "pos", brands: ["Epson", "Pozer", "Honeywell"] },
  { key: "network", brands: ["D-Link", "TP-Link", "Ubiquiti", "Mercusys", "Huawei"] },
] as const;

/** Export markets as listed in the company profile. */
export const exportMarkets = {
  middleEast: [
    { en: "Oman", ar: "عُمان" },
    { en: "Qatar", ar: "قطر" },
    { en: "Bahrain", ar: "البحرين" },
    { en: "Saudi Arabia", ar: "السعودية" },
  ],
  africa: [
    { en: "Senegal", ar: "السنغال" },
    { en: "Niger", ar: "النيجر" },
    { en: "Guinea", ar: "غينيا" },
    { en: "Tanzania", ar: "تنزانيا" },
    { en: "Malawi", ar: "مالاوي" },
    { en: "Ivory Coast", ar: "ساحل العاج" },
    { en: "Comoros", ar: "جزر القمر" },
    { en: "Gabon", ar: "الغابون" },
    { en: "Congo", ar: "الكونغو" },
    { en: "Cameroon", ar: "الكاميرون" },
    { en: "Abidjan", ar: "أبيدجان" },
    { en: "Kenya", ar: "كينيا" },
    { en: "Uganda", ar: "أوغندا" },
    { en: "Mali", ar: "مالي" },
    { en: "Chad", ar: "تشاد" },
    { en: "Sudan", ar: "السودان" },
    { en: "Eritrea", ar: "إريتريا" },
    { en: "Ethiopia", ar: "إثيوبيا" },
    { en: "Angola", ar: "أنغولا" },
  ],
};
