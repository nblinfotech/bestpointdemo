"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, RefreshCw, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AdminCategory, AdminData, AdminProduct } from "@/lib/admin/storage";
import { slugify } from "./useAdmin";
import { Btn, Pill, useToast } from "./ui";

/** Spreadsheet columns, in the order of the template. */
const COLUMNS = [
  { key: "name", title: "Name", width: 30, example: "Inspiron 15 Laptop" },
  { key: "nameAr", title: "Name (Arabic)", width: 28, example: "لابتوب إنسبايرون 15" },
  { key: "brand", title: "Brand", width: 14, example: "Dell" },
  { key: "category", title: "Category", width: 22, example: "Laptops & desktops" },
  { key: "price", title: "Price (AED)", width: 12, example: 2199 },
  { key: "discount", title: "Offer % off", width: 12, example: 10 },
  { key: "tagline", title: "Short line", width: 34, example: "Everyday laptop for work and study" },
  { key: "taglineAr", title: "Short line (Arabic)", width: 30, example: "لابتوب يومي للعمل والدراسة" },
  { key: "description", title: "Description", width: 50, example: "15.6-inch Full HD screen, Intel Core i5, 16 GB memory and 512 GB SSD." },
  { key: "descriptionAr", title: "Description (Arabic)", width: 46, example: "" },
  { key: "visible", title: "Show on website", width: 16, example: "Yes" },
  { key: "featured", title: "Featured", width: 11, example: "No" },
  { key: "inStock", title: "In stock", width: 10, example: "Yes" },
  { key: "photos", title: "Photo links", width: 40, example: "" },
] as const;
type ColKey = (typeof COLUMNS)[number]["key"];

const norm = (s: unknown) => String(s ?? "").toLowerCase().replace(/[^a-z0-9؀-ۿ%]/g, "");
const headerMap = new Map<string, ColKey>(COLUMNS.map((c) => [norm(c.title), c.key]));
// A few friendly alternatives people tend to type.
[["product", "name"], ["productname", "name"], ["title", "name"], ["price", "price"], ["priceaed", "price"], ["discount", "discount"], ["discount%", "discount"], ["offer", "discount"], ["%off", "discount"], ["photo", "photos"], ["photos", "photos"], ["images", "photos"], ["image", "photos"], ["stock", "inStock"], ["visible", "visible"], ["show", "visible"]].forEach(([a, b]) => headerMap.set(a, b as ColKey));

function yesNo(v: unknown, fallback: boolean) {
  const s = norm(v);
  if (!s) return fallback;
  if (["yes", "y", "true", "1", "نعم", "on"].includes(s)) return true;
  if (["no", "n", "false", "0", "لا", "off"].includes(s)) return false;
  return fallback;
}

function toNumber(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function findCategory(v: unknown, cats: AdminCategory[]) {
  const s = norm(v);
  if (!s) return null;
  return cats.find((c) => norm(c.key) === s || norm(c.name.en) === s || norm(c.name.ar) === s) ?? cats.find((c) => norm(c.name.en).includes(s) || s.includes(norm(c.key))) ?? null;
}

type Parsed = { row: number; product: AdminProduct; problems: string[]; match: AdminProduct | null };

export function parseRows(rows: unknown[][], data: AdminData): { items: Parsed[]; error?: string } {
  const headerIndex = rows.findIndex((r) => r.some((c) => headerMap.get(norm(c)) === "name"));
  if (headerIndex < 0) return { items: [], error: "We could not find a “Name” column. Start from the template so the columns are right." };
  const cols = rows[headerIndex].map((c) => headerMap.get(norm(c)) ?? null);
  const items: Parsed[] = [];
  for (let i = headerIndex + 1; i < rows.length; i++) {
    const r = rows[i];
    const get = (k: ColKey) => {
      const idx = cols.indexOf(k);
      return idx >= 0 ? r[idx] : undefined;
    };
    const name = String(get("name") ?? "").trim();
    if (!name && r.every((c) => c === null || c === "")) continue;
    const problems: string[] = [];
    if (!name) problems.push("Name is empty");
    const brand = String(get("brand") ?? "").trim();
    if (!brand) problems.push("Brand is empty");
    const cat = findCategory(get("category"), data.categories);
    if (!cat) problems.push(get("category") ? `Category “${get("category")}” not found` : "Category is empty");
    const price = toNumber(get("price"));
    if (get("price") && price === null) problems.push("Price is not a number");
    let discount = toNumber(get("discount")) ?? 0;
    if (discount > 0 && discount < 1) discount = Math.round(discount * 100); // Excel percent cells
    if (discount < 0 || discount > 90) problems.push("Offer must be between 0 and 90");
    const photos = String(get("photos") ?? "")
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter((s) => /^https?:\/\//.test(s) || s.startsWith("/"));
    const match = data.products.find((p) => norm(p.name.en) === norm(name) && norm(p.brand) === norm(brand)) ?? null;
    // For products already in the list, an empty cell keeps what is there.
    const text = (k: ColKey, current = "") => String(get(k) ?? "").trim() || current;
    const finalPrice = price ?? (match && !get("price") ? match.price : null);
    const product: AdminProduct = {
      slug: match?.slug ?? "",
      name: { en: name, ar: text("nameAr", match?.name.ar) },
      brand,
      category: cat?.key ?? data.categories[0]?.key ?? "laptops",
      tagline: { en: text("tagline", match?.tagline.en), ar: text("taglineAr", match?.tagline.ar) },
      description: { en: text("description", match?.description.en), ar: text("descriptionAr", match?.description.ar) },
      price: finalPrice,
      discount: finalPrice === null ? 0 : Math.min(90, Math.max(0, Math.round(discount))),
      images: photos.length ? photos : match?.images ?? [],
      visible: yesNo(get("visible"), true),
      featured: yesNo(get("featured"), false),
      inStock: yesNo(get("inStock"), true),
      updatedAt: Date.now(),
    };
    items.push({ row: i + 1, product, problems, match });
  }
  return { items };
}

export async function downloadTemplate(data: AdminData, withProducts: boolean) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const header = COLUMNS.map((c) => ({ value: c.title, fontWeight: "bold" as const, backgroundColor: "#0E1430", textColor: "#FFFFFF" }));
  const yn = (b: boolean) => (b ? "Yes" : "No");
  const rows = withProducts
    ? data.products.map((p) => [
        p.name.en,
        p.name.ar,
        p.brand,
        data.categories.find((c) => c.key === p.category)?.name.en ?? p.category,
        p.price ?? undefined,
        p.discount || undefined,
        p.tagline.en,
        p.tagline.ar,
        p.description.en,
        p.description.ar,
        yn(p.visible),
        yn(p.featured),
        yn(p.inStock),
        p.images.filter((s) => !s.startsWith("data:")).join(", "),
      ])
    : [COLUMNS.map((c) => c.example)];
  const categories = [[{ value: "Categories you can use", fontWeight: "bold" as const }], ...data.categories.map((c) => [c.name.en])];
  await writeXlsxFile(
    [
      { data: [header, ...rows], sheet: "Products", columns: COLUMNS.map((c) => ({ width: c.width })), stickyRowsCount: 1 },
      { data: categories, sheet: "Categories", columns: [{ width: 30 }] },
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
        rows = (await file.text())
          .split(/\r?\n/)
          .map((line) => line.match(/("([^"]|"")*"|[^,]*)(,|$)/g)?.map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"')) ?? []);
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
                  <p className="text-sm text-[#5b6480]">It has the right columns and an example row. Photos are optional: paste web links to pictures, or add photos later.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Btn tone="plain" onClick={() => downloadTemplate(data, false)}>
                      <Download className="size-4" aria-hidden /> Empty template
                    </Btn>
                    <Btn tone="ghost" onClick={() => downloadTemplate(data, true)}>
                      <Download className="size-4" aria-hidden /> Current products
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

function Stat({ n, label, tone }: { n: number; label: string; tone: "green" | "blue" | "red" }) {
  return (
    <div className={cn("rounded-[14px] p-4", tone === "green" ? "bg-[#e3f6ec] text-[#137a47]" : tone === "blue" ? "bg-[#e8ecff] text-[#1f36c9]" : "bg-[#fdecec] text-[#b42318]")}>
      <p className="font-display text-[1.7rem] font-bold leading-none tabular-nums">{n}</p>
      <p className="mt-1 text-sm font-medium">{label}</p>
    </div>
  );
}
