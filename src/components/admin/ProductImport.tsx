"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Info, RefreshCw, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AdminCategory, AdminData, AdminProduct, AdminSpec } from "@/lib/admin/storage";
import { originalContent } from "@/lib/content/apply";
import { slugify } from "./useAdmin";
import { specNames, withDetails } from "./productDetails";
import { Btn, Pill, useToast } from "./ui";

/**
 * The product spreadsheet: the template the store fills in, the export of the
 * current products, and reading either back. Photos are not part of it: they
 * are added to each product in the panel, where they can be checked and cut out.
 */

type Column = { key: ColKey; title: string; required?: boolean; width: number; help: string; example: string | number };
type ColKey =
  | "name" | "nameAr" | "brand" | "model" | "category" | "price" | "discount" | "tagline" | "taglineAr" | "description" | "descriptionAr"
  | "features" | "featuresAr" | "specs" | "specsAr" | "visible" | "featured" | "inStock";

/** Spreadsheet columns, in the order of the template. Required ones are marked with * in the heading. */
const COLUMNS: Column[] = [
  { key: "name", title: "Product name", required: true, width: 30, help: "The name shown on the website, without the brand.", example: "Inspiron 15 Laptop" },
  { key: "nameAr", title: "Product name (Arabic)", width: 28, help: "Leave empty to show the English name on the Arabic site.", example: "لابتوب إنسبايرون 15" },
  { key: "brand", title: "Brand", required: true, width: 14, help: "The maker, for example Dell, HP, Canon.", example: "Dell" },
  { key: "model", title: "Model number", width: 18, help: "The maker's model or part number. It goes in WhatsApp enquiries.", example: "3520-i5" },
  { key: "category", title: "Category", required: true, width: 22, help: "One of the names on the “Categories” sheet.", example: "Laptops & desktops" },
  { key: "price", title: "Price (AED)", width: 12, help: "Numbers only. Leave empty to show “Ask for price”.", example: 2199 },
  { key: "discount", title: "Offer % off", width: 12, help: "Optional, 0 to 90. Needs a price.", example: 10 },
  { key: "tagline", title: "Short line", required: true, width: 34, help: "One short sentence under the name on product cards.", example: "Everyday laptop for work and study" },
  { key: "taglineAr", title: "Short line (Arabic)", width: 30, help: "Optional.", example: "لابتوب يومي للعمل والدراسة" },
  { key: "description", title: "Description", required: true, width: 50, help: "A few sentences for the product page: what it is and who it suits.", example: "A 15.6-inch laptop for office work, study and streaming, with a fast SSD and a comfortable full-size keyboard." },
  { key: "descriptionAr", title: "Description (Arabic)", width: 46, help: "Optional.", example: "" },
  { key: "features", title: "Key features", width: 40, help: "One feature per line (press Alt+Enter for a new line in the cell).", example: "Full HD anti-glare screen\nFast 512 GB SSD\nNumber pad keyboard" },
  { key: "featuresAr", title: "Key features (Arabic)", width: 36, help: "Optional. Same order as the English lines.", example: "" },
  { key: "specs", title: "Specifications", width: 44, help: "One per line as Name: value. Use the names on the “Specifications” sheet.", example: "Processor: Intel Core i5-1235U\nMemory: 16 GB DDR4\nStorage: 512 GB SSD\nScreen: 15.6-inch Full HD" },
  { key: "specsAr", title: "Specifications (Arabic)", width: 40, help: "Optional. Only for values that need Arabic wording.", example: "" },
  { key: "visible", title: "Show on website", width: 16, help: "Yes or No. Empty means Yes.", example: "Yes" },
  { key: "featured", title: "Featured", width: 11, help: "Yes to show it in the homepage showroom. Empty means No.", example: "No" },
  { key: "inStock", title: "In stock", width: 10, help: "Yes or No. Empty means Yes.", example: "Yes" },
];

const heading = (c: Column) => (c.required ? `${c.title} *` : c.title);

const norm = (s: unknown) => String(s ?? "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff%]/g, "");
const headerMap = new Map<string, ColKey>(COLUMNS.map((c) => [norm(c.title), c.key]));
// Earlier template headings and a few words people tend to type.
(
  [
    ["name", "name"], ["nameArabic", "nameAr"], ["product", "name"], ["title", "name"], ["model", "model"], ["modelno", "model"], ["partnumber", "model"],
    ["price", "price"], ["priceaed", "price"], ["discount", "discount"], ["discount%", "discount"], ["offer", "discount"], ["%off", "discount"],
    ["features", "features"], ["highlights", "features"], ["specs", "specs"], ["specification", "specs"],
    ["stock", "inStock"], ["visible", "visible"], ["show", "visible"],
  ] as const
).forEach(([a, b]) => headerMap.set(norm(a), b));

function yesNo(v: unknown, fallback: boolean) {
  const s = norm(v);
  if (!s) return fallback;
  if (["yes", "y", "true", "1", "نعم", "on"].includes(s)) return true;
  if (["no", "n", "false", "0", "لا", "off"].includes(s)) return false;
  return fallback;
}

function toNumber(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const digits = String(v).replace(/[^0-9.]/g, "");
  const n = Number(digits);
  return digits && Number.isFinite(n) ? n : null;
}

function findCategory(v: unknown, cats: AdminCategory[]) {
  const s = norm(v);
  if (!s) return null;
  return cats.find((c) => norm(c.key) === s || norm(c.name.en) === s || norm(c.name.ar) === s) ?? cats.find((c) => norm(c.name.en).includes(s) || s.includes(norm(c.key))) ?? null;
}

/** Lines of a cell, without bullets. */
const lines = (v: unknown) =>
  String(v ?? "")
    .split(/\r?\n|•/)
    .map((l) => l.replace(/^\s*[-*–·]\s*/, "").trim())
    .filter(Boolean);

// Other words for specification names.
const specAliases: Record<string, string> = { cpu: "processor", ram: "memory", ssd: "storage", hdd: "storage", gpu: "graphics", display: "screen", size: "dimensions", ip: "protection", flight: "flightTime" };

function findSpec(label: string) {
  const s = norm(label);
  if (!s) return null;
  const alias = specAliases[s];
  return (
    specNames.find((n) => n.key === alias || norm(n.key) === s || norm(n.en) === s || norm(n.ar) === s) ??
    (s.length >= 4 ? specNames.find((n) => norm(n.en).startsWith(s) || (norm(n.ar) && norm(n.ar).startsWith(s))) : undefined) ??
    null
  );
}

/** "Name: value" lines into specifications. Unknown names are reported, not kept. */
function readSpecs(en: unknown, ar: unknown, warnings: string[]): AdminSpec[] {
  const out: AdminSpec[] = [];
  const unknown: string[] = [];
  const split = (l: string) => {
    const i = l.search(/[:：]/);
    return i < 0 ? null : { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() };
  };
  for (const l of lines(en)) {
    const p = split(l);
    const spec = p && findSpec(p.label);
    if (!p || !p.value) unknown.push(l);
    else if (!spec) unknown.push(p.label);
    else {
      const have = out.find((s) => s.key === spec.key);
      if (have) have.value.en = `${have.value.en}, ${p.value}`;
      else out.push({ key: spec.key, value: { en: p.value, ar: "" } });
    }
  }
  for (const l of lines(ar)) {
    const p = split(l);
    const spec = p && findSpec(p.label);
    const have = spec && out.find((s) => s.key === spec.key);
    if (p && have && p.value) have.value.ar = p.value;
    else unknown.push(p?.label || l);
  }
  if (unknown.length) warnings.push(`Specifications left out: ${unknown.map((u) => `“${u.slice(0, 40)}”`).join(", ")}. Write them as Name: value, with a name from the Specifications sheet.`);
  return out;
}

type Parsed = { row: number; product: AdminProduct; problems: string[]; warnings: string[]; match: AdminProduct | null };

export function parseRows(rows: unknown[][], data: AdminData): { items: Parsed[]; error?: string } {
  const headerIndex = rows.findIndex((r) => r.some((c) => headerMap.get(norm(c)) === "name"));
  if (headerIndex < 0) return { items: [], error: "We could not find a “Product name” column. Start from the template so the columns are right." };
  const cols = rows[headerIndex].map((c) => headerMap.get(norm(c)) ?? null);
  const items: Parsed[] = [];
  for (let i = headerIndex + 1; i < rows.length; i++) {
    const r = rows[i];
    const has = (k: ColKey) => cols.includes(k);
    const get = (k: ColKey) => {
      const idx = cols.indexOf(k);
      return idx >= 0 ? r[idx] : undefined;
    };
    const cell = (k: ColKey) => String(get(k) ?? "").trim();
    if (r.every((c) => c === null || c === undefined || String(c).trim() === "")) continue;
    const name = cell("name");
    const problems: string[] = [];
    const warnings: string[] = [];
    const brand = cell("brand");
    const match = name ? data.products.find((p) => norm(p.name.en) === norm(name) && norm(p.brand) === norm(brand)) ?? null : null;
    const current = match ? withDetails(match) : null;
    // For products already in the list, an empty cell keeps what is there.
    const text = (k: ColKey, now = "") => cell(k) || now;

    if (!name) problems.push("Product name is empty");
    if (!brand) problems.push("Brand is empty");
    const cat = cell("category") ? findCategory(get("category"), data.categories) : match ? data.categories.find((c) => c.key === match.category) ?? null : null;
    if (!cat) problems.push(cell("category") ? `Category “${cell("category")}” not found` : "Category is empty");
    const price = toNumber(get("price"));
    if (cell("price") && price === null) problems.push("Price is not a number");
    let discount = toNumber(get("discount")) ?? (match && !cell("discount") ? match.discount : 0);
    if (discount > 0 && discount < 1) discount = Math.round(discount * 100); // Excel percent cells
    if (discount < 0 || discount > 90) problems.push("Offer must be between 0 and 90");
    const tagline = { en: text("tagline", current?.tagline.en), ar: text("taglineAr", current?.tagline.ar) };
    const description = { en: text("description", current?.description.en), ar: text("descriptionAr", current?.description.ar) };
    if (!tagline.en) problems.push("Short line is empty");
    if (!description.en) problems.push("Description is empty");

    const finalPrice = price ?? (match && !cell("price") ? match.price : null);
    const product: AdminProduct = {
      slug: match?.slug ?? "",
      name: { en: name, ar: text("nameAr", match?.name.ar) },
      brand,
      category: cat?.key ?? data.categories[0]?.key ?? "laptops",
      tagline,
      description,
      price: finalPrice,
      discount: finalPrice === null ? 0 : Math.min(90, Math.max(0, Math.round(discount))),
      images: match?.images ?? [],
      visible: yesNo(get("visible"), match?.visible ?? true),
      featured: yesNo(get("featured"), match?.featured ?? false),
      inStock: yesNo(get("inStock"), match?.inStock ?? true),
      updatedAt: Date.now(),
    };
    if (cell("model") || current?.model) product.model = text("model", current?.model);
    if (cell("features") || (has("features") && !match)) {
      const en = lines(get("features"));
      const ar = lines(get("featuresAr"));
      product.highlights = { en, ar: en.map((_, j) => ar[j] ?? "") };
    } else if (match?.highlights) product.highlights = match.highlights;
    if (cell("specs") || (has("specs") && !match)) product.specs = readSpecs(get("specs"), get("specsAr"), warnings);
    else if (match?.specs) product.specs = match.specs;
    items.push({ row: i + 1, product, problems, warnings, match });
  }
  return { items };
}

/* ── The spreadsheet files ─────────────────────────────── */

const NAVY = "#0E1430";
const YELLOW = "#FFD84D";
const headCell = (c: Column) => ({ value: heading(c), fontWeight: "bold" as const, backgroundColor: c.required ? YELLOW : NAVY, textColor: c.required ? NAVY : "#FFFFFF", wrap: true, alignVertical: "center" as const, height: 32 });
const bold = (value: string) => ({ value, fontWeight: "bold" as const });
const wrapped = (value: string | number | undefined) => ({ value, wrap: true, alignVertical: "top" as const });

/** A specification value, as the spreadsheet writes it. */
const specText = (specs: AdminSpec[], lang: "en" | "ar") =>
  specs
    .filter((s) => s.value[lang]?.trim())
    .map((s) => `${(lang === "ar" ? specNames.find((n) => n.key === s.key)?.ar : null) || specNames.find((n) => n.key === s.key)?.en || s.key}: ${s.value[lang].trim()}`)
    .join("\n");

/** The first value each specification has in the sample catalogue, as an example. */
function specExample(key: string) {
  for (const p of originalContent.products) {
    const s = p.specs.find((x) => x.key === key);
    if (s) return typeof s.value === "string" ? s.value : s.value.en;
  }
  return "";
}

export async function downloadTemplate(data: AdminData, withProducts: boolean) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const yn = (b: boolean) => (b ? "Yes" : "No");
  const catName = (key: string) => data.categories.find((c) => c.key === key)?.name.en ?? key;

  const rows = withProducts
    ? data.products.map(withDetails).map((p) => {
        const values: Record<ColKey, string | number | undefined> = {
          name: p.name.en,
          nameAr: p.name.ar,
          brand: p.brand,
          model: p.model,
          category: catName(p.category),
          price: p.price ?? undefined,
          discount: p.discount || undefined,
          tagline: p.tagline.en,
          taglineAr: p.tagline.ar,
          description: p.description.en,
          descriptionAr: p.description.ar,
          features: p.highlights?.en.join("\n"),
          featuresAr: p.highlights?.ar.join("\n"),
          specs: specText(p.specs ?? [], "en"),
          specsAr: specText(p.specs ?? [], "ar"),
          visible: yn(p.visible),
          featured: yn(p.featured),
          inStock: yn(p.inStock),
        };
        return COLUMNS.map((c) => wrapped(values[c.key] || undefined));
      })
    : [];

  const guide = [
    [{ value: "How to fill in the product sheet", fontWeight: "bold" as const, fontSize: 16, columnSpan: 4 }],
    [{ value: "• One product per row on the “Products” sheet. Keep the headings in row 1 as they are.", columnSpan: 4 }],
    [{ value: "• Yellow columns marked * must be filled in. The others are optional.", columnSpan: 4 }],
    [{ value: "• Photos are not part of this sheet. After the import, open each product in the admin panel and add its photos there.", columnSpan: 4 }],
    [{ value: "• Several lines in one cell: press Alt+Enter on Windows, or Control+Option+Return on a Mac.", columnSpan: 4 }],
    [{ value: "• A product that is already on the website (same name and brand) is updated. Empty cells keep what it has now.", columnSpan: 4 }],
    [],
    [bold("Column"), bold("Required"), bold("What to write"), bold("Example")],
    ...COLUMNS.map((c) => {
      const example = c.key === "category" ? data.categories[0]?.name.en ?? "" : c.example;
      return [bold(c.title), c.required ? { value: "Yes", fontWeight: "bold" as const, backgroundColor: YELLOW } : { value: "Optional" }, wrapped(c.help), wrapped(example === "" ? undefined : example)];
    }),
  ];

  const categories = [[bold("Category (write it like this)"), bold("Arabic name")], ...data.categories.map((c) => [{ value: c.name.en }, { value: c.name.ar }])];
  const specs = [
    [bold("Specification name"), bold("Arabic name"), bold("Example line")],
    ...specNames.map((n) => [{ value: n.en }, { value: n.ar }, { value: specExample(n.key) ? `${n.en}: ${specExample(n.key)}` : undefined }]),
  ];

  await writeXlsxFile(
    [
      { data: [COLUMNS.map(headCell), ...rows], sheet: "Products", columns: COLUMNS.map((c) => ({ width: c.width })), stickyRowsCount: 1, stickyColumnsCount: 1 },
      { data: guide, sheet: "How to fill in", columns: [{ width: 26 }, { width: 11 }, { width: 60 }, { width: 50 }] },
      { data: categories, sheet: "Categories", columns: [{ width: 32 }, { width: 28 }] },
      { data: specs, sheet: "Specifications", columns: [{ width: 28 }, { width: 22 }, { width: 50 }] },
    ],
    {},
  ).toFile(withProducts ? "bestpoint-products.xlsx" : "bestpoint-products-template.xlsx");
}

export function ImportDialog({ data, onClose, onImport }: { data: AdminData; onClose: () => void; onImport: (items: AdminProduct[], log: string) => void }) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<"pick" | "check">("pick");
  const [items, setItems] = useState<Parsed[]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [updateExisting, setUpdateExisting] = useState(true);

  const read = async (file?: File) => {
    if (!file) return;
    setError("");
    setBusy(true);
    setFileName(file.name);
    try {
      let rows: unknown[][];
      if (/\.csv$/i.test(file.name)) {
        rows = readCsv(await file.text());
      } else {
        const { readSheet } = await import("read-excel-file/browser");
        rows = (await readSheet(file)) as unknown[][];
      }
      const r = parseRows(rows, data);
      if (r.error) setError(r.error);
      else if (!r.items.length) setError("The file has no product rows under the headings.");
      else {
        setItems(r.items);
        setStage("check");
      }
    } catch {
      setError("This file could not be read. Save it as an Excel workbook (.xlsx) or CSV and try again.");
    } finally {
      setBusy(false);
    }
  };

  const good = items.filter((i) => !i.problems.length);
  const bad = items.filter((i) => i.problems.length);
  const updates = good.filter((i) => i.match).length;
  const adds = good.length - (updateExisting ? updates : 0);

  const commit = () => {
    const taken = new Set(data.products.map((p) => p.slug));
    const out = good
      .filter((i) => updateExisting || !i.match)
      .map((i) => {
        if (i.match && updateExisting) return i.product;
        let slug = slugify(`${i.product.brand} ${i.product.name.en}`);
        while (taken.has(slug)) slug += "-2";
        taken.add(slug);
        return { ...i.product, slug };
      });
    onImport(out, `Imported ${out.length} products from ${fileName}`);
    toast(`${out.length} products imported`);
    onClose();
  };

  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-[#0e1430]/50 p-3 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Import products from Excel"
        initial={{ scale: 0.96, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[#eef0f4] px-5 py-4">
          <span className="grid size-11 place-items-center rounded-[12px] bg-[#e3f6ec] text-[#137a47]">
            <FileSpreadsheet className="size-6" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold">Import products from Excel</h2>
            <p className="text-sm text-[#5b6480]">{stage === "pick" ? "Add many products at once from a spreadsheet." : fileName}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-[12px] hover:bg-[#f3f4f8]">
            <X className="size-6" aria-hidden />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {stage === "pick" ? (
            <ol className="grid gap-4">
              <li className="flex gap-4 rounded-[16px] bg-[#f6f7fb] p-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2440f0] font-display text-sm font-bold text-white">1</span>
                <div className="flex-1">
                  <p className="font-semibold">Download the template</p>
                  <p className="text-sm text-[#5b6480]">One product per row. Yellow columns are required: name, brand, category, short line and description. The “How to fill in” sheet explains every column. Photos are added afterwards, on each product here in the panel.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Btn tone="plain" onClick={() => downloadTemplate(data, false)}>
                      <Download className="size-4" aria-hidden /> Empty template
                    </Btn>
                    <Btn tone="ghost" onClick={() => downloadTemplate(data, true)}>
                      <Download className="size-4" aria-hidden /> Current products, to edit
                    </Btn>
                  </div>
                </div>
              </li>
              <li className="flex gap-4 rounded-[16px] bg-[#f6f7fb] p-4">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2440f0] font-display text-sm font-bold text-white">2</span>
                <div className="flex-1">
                  <p className="font-semibold">Fill it in and upload it here</p>
                  <div
                    onDragOver={(e) => (e.preventDefault(), setDrag(true))}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDrag(false);
                      read(e.dataTransfer.files[0]);
                    }}
                    className={cn("mt-3 grid place-items-center gap-3 rounded-[14px] border-2 border-dashed p-8 text-center transition-colors", drag ? "border-[#2440f0] bg-[#eef1ff]" : "border-[#c9cfdc] bg-white")}
                  >
                    <FileSpreadsheet className="size-10 text-[#1fa463]" aria-hidden />
                    <p className="text-[#4b5470]">{busy ? "Reading the file…" : "Drag your Excel file here, or"}</p>
                    <Btn onClick={() => fileRef.current?.click()} disabled={busy}>
                      <Upload className="size-4" aria-hidden /> Choose file
                    </Btn>
                    <p className="text-xs text-[#8a91a6]">Excel (.xlsx) or CSV</p>
                    <input ref={fileRef} type="file" accept=".xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" className="sr-only" onChange={(e) => read(e.target.files?.[0])} />
                  </div>
                  {error && (
                    <p role="alert" className="mt-3 rounded-[12px] bg-[#fdecec] px-4 py-3 text-sm text-[#b42318]">
                      {error}
                    </p>
                  )}
                </div>
              </li>
            </ol>
          ) : (
            <div className="grid gap-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat tone="green" n={good.length} label="Ready to import" />
                <Stat tone="blue" n={updates} label="Already in the list" />
                <Stat tone="red" n={bad.length} label="Need fixing" />
              </div>
              {updates > 0 && (
                <label className="flex items-center gap-3 rounded-[14px] bg-[#f6f7fb] p-4">
                  <input type="checkbox" checked={updateExisting} onChange={(e) => setUpdateExisting(e.target.checked)} className="size-5 accent-[#2440f0]" />
                  <span>
                    <span className="block font-semibold">Update products that are already in the list</span>
                    <span className="block text-sm text-[#5b6480]">Matched by name and brand. Empty cells keep the current details. Untick to skip them.</span>
                  </span>
                </label>
              )}
              <div className="overflow-hidden rounded-[14px] ring-1 ring-[#e3e6ee]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f6f7fb] text-[#5b6480]">
                    <tr>
                      <th className="px-3 py-2.5 font-semibold">Row</th>
                      <th className="px-3 py-2.5 font-semibold">Product</th>
                      <th className="hidden px-3 py-2.5 font-semibold sm:table-cell">Price</th>
                      <th className="px-3 py-2.5 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef0f4]">
                    {items.map((it) => (
                      <tr key={it.row} className={it.problems.length ? "bg-[#fff7f7]" : ""}>
                        <td className="px-3 py-2.5 tabular-nums text-[#8a91a6]">{it.row}</td>
                        <td className="px-3 py-2.5">
                          <span className="font-semibold">{it.product.name.en || "—"}</span>
                          <span className="block text-xs text-[#5b6480]">
                            {it.product.brand || "No brand"} · {data.categories.find((c) => c.key === it.product.category)?.name.en}
                          </span>
                        </td>
                        <td className="hidden px-3 py-2.5 tabular-nums sm:table-cell">
                          {it.product.price !== null ? `AED ${it.product.price.toLocaleString("en-US")}` : "Ask"}
                          {it.product.discount > 0 && <span className="ml-1 text-[#c62828]">−{it.product.discount}%</span>}
                        </td>
                        <td className="px-3 py-2.5">
                          {it.problems.length ? (
                            <span className="flex items-start gap-1.5 text-[#b42318]">
                              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                              {it.problems.join(", ")}
                            </span>
                          ) : it.warnings.length ? (
                            <span className="flex items-start gap-1.5 text-[#8a5a00]">
                              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                              <span>
                                <span className="font-semibold">{it.match ? (updateExisting ? "Update" : "Skip") : "New"}.</span> {it.warnings.join(" ")}
                              </span>
                            </span>
                          ) : it.match ? (
                            <Pill tone="blue">
                              <RefreshCw className="size-3" aria-hidden /> {updateExisting ? "Update" : "Skip"}
                            </Pill>
                          ) : (
                            <Pill tone="green">
                              <CheckCircle2 className="size-3" aria-hidden /> New
                            </Pill>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {bad.length > 0 && <p className="text-sm text-[#5b6480]">Rows that need fixing are left out. Correct them in the file and import again.</p>}
            </div>
          )}
        </div>

        {stage === "check" && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#eef0f4] px-5 py-4">
            <Btn tone="plain" onClick={() => (setStage("pick"), setItems([]))}>
              Choose another file
            </Btn>
            <Btn onClick={commit} disabled={!good.length || (!adds && !(updateExisting && updates))}>
              Import {updateExisting ? good.length : adds} products
            </Btn>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

/** Rows of a CSV file, with quoted cells that may hold commas, quotes and line breaks. */
function readCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function Stat({ n, label, tone }: { n: number; label: string; tone: "green" | "blue" | "red" }) {
  return (
    <div className={cn("rounded-[14px] p-4", tone === "green" ? "bg-[#e3f6ec] text-[#137a47]" : tone === "blue" ? "bg-[#e8ecff] text-[#1f36c9]" : "bg-[#fdecec] text-[#b42318]")}>
      <p className="font-display text-[1.7rem] font-bold leading-none tabular-nums">{n}</p>
      <p className="mt-1 text-sm font-medium">{label}</p>
    </div>
  );
}
