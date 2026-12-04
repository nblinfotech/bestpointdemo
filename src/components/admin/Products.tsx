"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Copy, ImagePlus, Pencil, Plus, Search, Star, Trash2, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AdminData, AdminProduct } from "@/lib/admin/storage";
import { slugify, timeAgo, useAdmin } from "./useAdmin";
import { BiField, Btn, Confirm, Field, PageHeader, Pill, Switch, Toggle, useToast } from "./ui";

type Filter = "all" | "live" | "hidden" | "featured" | "demo";
const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "live", label: "On website" },
  { key: "hidden", label: "Hidden" },
  { key: "featured", label: "Featured" },
  { key: "demo", label: "Samples" },
];

export function ProductsAdmin() {
  return (
    <Suspense>
      <Products />
    </Suspense>
  );
}

const blank = (category: string): AdminProduct => ({
  slug: "",
  name: { en: "", ar: "" },
  brand: "",
  category,
  tagline: { en: "", ar: "" },
  description: { en: "", ar: "" },
  price: null,
  image: "",
  visible: true,
  featured: false,
  inStock: true,
  demo: false,
  updatedAt: Date.now(),
});

function Products() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [filter, setFilter] = useState<Filter>((params.get("filter") as Filter) || "all");
  const [editing, setEditing] = useState<AdminProduct | null>(() => (params.get("new") ? blank(data.categories[0]?.key ?? "laptops") : null));
  const [isNew, setIsNew] = useState(Boolean(params.get("new")));
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);

  const catName = (key: string) => data.categories.find((c) => c.key === key)?.name.en ?? key;

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...data.products]
      .filter((p) => cat === "all" || p.category === cat)
      .filter((p) => (filter === "live" ? p.visible : filter === "hidden" ? !p.visible : filter === "featured" ? p.featured : filter === "demo" ? p.demo : true))
      .filter((p) => !term || `${p.brand} ${p.name.en} ${p.name.ar}`.toLowerCase().includes(term))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [data.products, q, cat, filter]);

  const patch = (slug: string, change: Partial<AdminProduct>, log: string) =>
    save((d) => ({ ...d, products: d.products.map((p) => (p.slug === slug ? { ...p, ...change, updatedAt: Date.now() } : p)) }), log);

  const openNew = () => {
    setIsNew(true);
    setEditing(blank(cat !== "all" ? cat : data.categories[0]?.key ?? "laptops"));
  };
  const close = () => {
    setEditing(null);
    if (params.get("new")) router.replace("/admin/products");
  };

  const remove = (p: AdminProduct) => {
    const before: AdminData = data;
    save((d) => ({ ...d, products: d.products.filter((x) => x.slug !== p.slug) }), `Deleted “${p.brand} ${p.name.en}”`);
    toast(`“${p.name.en}” deleted`, { undo: () => save(() => before, `Restored “${p.brand} ${p.name.en}”`) });
  };

  const duplicate = (p: AdminProduct) => {
    let slug = `${p.slug}-copy`;
    while (data.products.some((x) => x.slug === slug)) slug += "-1";
    const copy = { ...p, slug, name: { en: `${p.name.en} (copy)`, ar: p.name.ar }, visible: false, demo: false, updatedAt: Date.now() };
    save((d) => ({ ...d, products: [copy, ...d.products] }), `Duplicated “${p.name.en}”`);
    toast("Copy made. It stays hidden until you switch it on.");
  };

  return (
    <>
      <PageHeader
        title="Products"
        intro="Add, edit or hide products. Switch a product off to hide it from the website without deleting it."
        action={
          <Btn size="lg" onClick={openNew}>
            <Plus className="size-5" aria-hidden /> Add a product
          </Btn>
        }
      />

      {/* Search and filters */}
      <div className="sticky top-16 z-20 -mx-4 mb-5 grid gap-3 bg-[#f3f4f8]/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <label className="relative block">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#8a91a6]" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or brand…" className="h-13 w-full rounded-[14px] border border-[#d5d9e3] bg-white pl-12 pr-4 text-[1.02rem] outline-none focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {filters.map((f) => (
            <Chip key={f.key} active={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-[#d5d9e3]" />
          <Chip active={cat === "all"} onClick={() => setCat("all")}>
            Every category
          </Chip>
          {data.categories.map((c) => (
            <Chip key={c.key} active={cat === c.key} onClick={() => setCat(c.key)}>
              {c.name.en}
            </Chip>
          ))}
        </div>
      </div>

      <p className="mb-3 text-sm text-[#5b6480]">
        Showing {list.length} of {data.products.length} products
      </p>

      {list.length === 0 ? (
        <div className="rounded-[18px] border-2 border-dashed border-[#d5d9e3] p-10 text-center">
          <p className="font-display text-lg font-semibold">No products match</p>
          <p className="mt-1 text-[#5b6480]">Try a different word or choose “All”.</p>
        </div>
      ) : (
        <motion.ul layout className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {list.map((p) => (
              <motion.li key={p.slug} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className={cn("flex flex-col overflow-hidden rounded-[18px] bg-white ring-1 ring-[#e3e6ee]", !p.visible && "opacity-70")}>
                <button type="button" onClick={() => (setIsNew(false), setEditing(p))} className="relative block aspect-[16/10] bg-[#eef0f4]" aria-label={`Edit ${p.brand} ${p.name.en}`}>
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" className="size-full object-contain p-4" />
                  ) : (
                    <ImagePlus className="m-auto size-8 text-[#9aa1b5]" aria-hidden />
                  )}
                  <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {!p.visible && <Pill tone="grey">Hidden</Pill>}
                    {p.demo && <Pill tone="amber">Sample</Pill>}
                    {!p.inStock && <Pill tone="red">Out of stock</Pill>}
                  </span>
                </button>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#5b6480]">
                        {p.brand} · {catName(p.category)}
                      </p>
                      <p className="truncate font-display text-[1.08rem] font-semibold">{p.name.en || "Untitled"}</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[#2440f0]">{p.price !== null ? `AED ${p.price.toLocaleString("en-US")}` : "Ask for price"}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => patch(p.slug, { featured: !p.featured }, `${p.featured ? "Removed" : "Featured"} “${p.name.en}” ${p.featured ? "from" : "on"} the homepage`)}
                      aria-pressed={p.featured}
                      aria-label={p.featured ? "Remove from homepage" : "Feature on homepage"}
                      title={p.featured ? "Featured on homepage" : "Feature on homepage"}
                      className={cn("grid size-10 place-items-center rounded-[10px] transition-colors", p.featured ? "bg-[#fff3cf] text-[#d29a00]" : "text-[#9aa1b5] hover:bg-[#f3f4f8]")}
                    >
                      <Star className="size-5" fill={p.featured ? "currentColor" : "none"} aria-hidden />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center gap-2 border-t border-[#eef0f4] pt-3">
                    <Switch checked={p.visible} label={`Show ${p.name.en} on website`} onChange={(v) => patch(p.slug, { visible: v }, `${v ? "Showed" : "Hid"} “${p.name.en}” ${v ? "on" : "from"} the website`)} />
                    <span className="text-sm font-medium text-[#4b5470]">{p.visible ? "On website" : "Hidden"}</span>
                    <span className="ml-auto flex gap-1">
                      <IconBtn label="Duplicate" onClick={() => duplicate(p)}>
                        <Copy className="size-[1.1rem]" aria-hidden />
                      </IconBtn>
                      <IconBtn label="Delete" danger onClick={() => setDeleting(p)}>
                        <Trash2 className="size-[1.1rem]" aria-hidden />
                      </IconBtn>
                      <Btn tone="plain" onClick={() => (setIsNew(false), setEditing(p))} className="min-h-10 px-3">
                        <Pencil className="size-4" aria-hidden /> Edit
                      </Btn>
                    </span>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <AnimatePresence>
        {editing && (
          <Editor
            key={editing.slug || "new"}
            initial={editing}
            isNew={isNew}
            data={data}
            onClose={close}
            onSave={(p) => {
              if (isNew) {
                let slug = slugify(`${p.brand} ${p.name.en}`);
                while (data.products.some((x) => x.slug === slug)) slug += "-2";
                save((d) => ({ ...d, products: [{ ...p, slug, updatedAt: Date.now() }, ...d.products] }), `Added “${p.brand} ${p.name.en}”`);
                toast(`“${p.name.en}” added`);
              } else {
                save((d) => ({ ...d, products: d.products.map((x) => (x.slug === p.slug ? { ...p, updatedAt: Date.now() } : x)) }), `Edited “${p.brand} ${p.name.en}”`);
                toast("Changes saved");
              }
              close();
            }}
          />
        )}
      </AnimatePresence>

      <Confirm
        open={Boolean(deleting)}
        title="Delete this product?"
        text={`“${deleting?.brand} ${deleting?.name.en}” will be removed. If you only want to hide it for now, use the switch instead.`}
        confirmLabel="Delete"
        onConfirm={() => deleting && remove(deleting)}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={cn("min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-[0.92rem] font-semibold transition-colors", active ? "bg-[#0e1430] text-white" : "bg-white text-[#2a3150] ring-1 ring-[#d5d9e3] hover:bg-[#eef1ff]")}>
      {children}
    </button>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cn("grid size-10 place-items-center rounded-[10px] text-[#5b6480]", danger ? "hover:bg-[#fdecec] hover:text-[#c62828]" : "hover:bg-[#f3f4f8] hover:text-[#0e1430]")}>
      {children}
    </button>
  );
}

/** Shrinks a photo in the browser so it saves quickly. */
function shrink(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not an image"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/webp", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function Editor({ initial, isNew, data, onClose, onSave }: { initial: AdminProduct; isNew: boolean; data: AdminData; onClose: () => void; onSave: (p: AdminProduct) => void }) {
  const [p, setP] = useState(initial);
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const set = (change: Partial<AdminProduct>) => setP((x) => ({ ...x, ...change }));

  const missing = [!p.name.en.trim() && "a product name", !p.brand.trim() && "a brand"].filter(Boolean) as string[];

  const pick = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Please choose a photo (JPG, PNG or WebP).", { tone: "warn" });
    setBusy(true);
    try {
      set({ image: await shrink(file) });
    } catch {
      toast("That photo could not be opened. Try another one.", { tone: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    setTried(true);
    if (missing.length) return;
    onSave({ ...p, demo: isNew ? false : p.demo && p === initial });
  };

  const catName = data.categories.find((c) => c.key === p.category)?.name.en ?? "";

  return (
    <motion.div className="fixed inset-0 z-[60] flex justify-end bg-[#0e1430]/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={isNew ? "Add a product" : "Edit product"}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 340, damping: 38 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-5xl flex-col bg-[#f3f4f8]"
      >
        <div className="flex items-center gap-3 border-b border-[#e3e6ee] bg-white px-4 py-3 md:px-6">
          <button type="button" onClick={onClose} aria-label="Close without saving" className="grid size-11 place-items-center rounded-[12px] hover:bg-[#eef1ff]">
            <X className="size-6" aria-hidden />
          </button>
          <h2 className="font-display text-xl font-bold">{isNew ? "Add a product" : "Edit product"}</h2>
          <div className="ml-auto flex gap-2">
            <Btn tone="plain" onClick={onClose} className="hidden sm:inline-flex">
              Cancel
            </Btn>
            <Btn onClick={submit}>{isNew ? "Add product" : "Save changes"}</Btn>
          </div>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-4 md:p-6 lg:grid-cols-[1fr_20rem]">
          <div className="grid content-start gap-5">
            {tried && missing.length > 0 && (
              <p role="alert" className="rounded-[14px] bg-[#fdecec] px-4 py-3 text-[#b42318]">
                Please add {missing.join(" and ")} before saving.
              </p>
            )}

            <Step n={1} title="Photo" text="A clear photo on a plain background works best. It is resized for you.">
              <div
                onDragOver={(e) => (e.preventDefault(), setDrag(true))}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  pick(e.dataTransfer.files[0]);
                }}
                className={cn("flex flex-col items-center gap-4 rounded-[16px] border-2 border-dashed p-5 text-center transition-colors sm:flex-row sm:text-left", drag ? "border-[#2440f0] bg-[#eef1ff]" : "border-[#d5d9e3] bg-white")}
              >
                <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-[#eef0f4]">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" className="size-full object-contain p-2" />
                  ) : (
                    <ImagePlus className="size-8 text-[#9aa1b5]" aria-hidden />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{busy ? "Preparing photo…" : "Drag a photo here, or"}</p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <Btn tone="primary" onClick={() => fileRef.current?.click()}>
                      <Upload className="size-4" aria-hidden /> Choose photo
                    </Btn>
                    {p.image && (
                      <Btn tone="ghost" onClick={() => set({ image: "" })}>
                        Remove
                      </Btn>
                    )}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
                </div>
              </div>
            </Step>

            <Step n={2} title="Name and brand">
              <div className="grid gap-4">
                <BiField label="Product name" value={p.name} onChange={(name) => set({ name })} help="For example: Inspiron 15 Laptop" />
                <Field label="Brand" value={p.brand} onChange={(brand) => set({ brand })} placeholder="HP, Dell, Sony…" />
                <BiField label="Short line under the name" value={p.tagline} onChange={(tagline) => set({ tagline })} help="One short sentence, like “Light laptop for work and study”." />
              </div>
            </Step>

            <Step n={3} title="Category" text="Where customers will find it.">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {data.categories.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    aria-pressed={p.category === c.key}
                    onClick={() => set({ category: c.key })}
                    className={cn("flex items-center gap-2 rounded-[14px] border-2 bg-white p-2.5 text-left transition-colors", p.category === c.key ? "border-[#2440f0] bg-[#f6f7ff]" : "border-transparent ring-1 ring-[#e3e6ee] hover:ring-[#2440f0]")}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.cover} alt="" className="size-11 shrink-0 rounded-[10px] bg-[#eef0f4] object-contain p-1" />
                    <span className="text-[0.92rem] font-semibold leading-tight">{c.name.en}</span>
                  </button>
                ))}
              </div>
            </Step>

            <Step n={4} title="Price">
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice active={p.price === null} onClick={() => set({ price: null })} title="Ask for price" text="Customers message you for the price" />
                <Choice active={p.price !== null} onClick={() => set({ price: p.price ?? 0 })} title="Show a price" text="The price appears on the website" />
              </div>
              {p.price !== null && (
                <div className="mt-4 max-w-xs">
                  <Field label="Price in AED" inputMode="decimal" value={p.price ? String(p.price) : ""} onChange={(v) => set({ price: Number(v.replace(/[^0-9.]/g, "")) || 0 })} placeholder="2499" />
                </div>
              )}
            </Step>

            <Step n={5} title="Description" text="Tell customers what it is good for. Two or three sentences are enough.">
              <BiField label="Description" multiline value={p.description} onChange={(description) => set({ description })} />
            </Step>

            <Step n={6} title="Show on the website">
              <div className="grid gap-3 divide-y divide-[#eef0f4]">
                <Toggle checked={p.visible} onChange={(visible) => set({ visible })} label="Show on website" description="Switch off to hide it without deleting." />
                <div className="pt-3">
                  <Toggle checked={p.featured} onChange={(featured) => set({ featured })} label="Feature on the homepage" description="Shows in “On the showroom floor”." />
                </div>
                <div className="pt-3">
                  <Toggle checked={p.inStock} onChange={(inStock) => set({ inStock })} label="In stock" description="Switch off to show “Out of stock”." />
                </div>
              </div>
            </Step>
          </div>

          {/* Live preview */}
          <aside className="lg:sticky lg:top-0 lg:self-start">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#5b6480]">Preview</p>
            <div className="overflow-hidden rounded-[18px] bg-white ring-1 ring-[#e3e6ee]">
              <div className="aspect-square bg-[#dfe1ea]">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" className="size-full object-contain p-6" />
                ) : (
                  <div className="grid size-full place-items-center text-[#8a91a6]">No photo yet</div>
                )}
              </div>
              <div className="p-4">
                <p className="text-sm text-[#5b6480]">
                  {p.brand || "Brand"}, {catName}
                </p>
                <p className="font-display text-xl font-bold">{p.name.en || "Product name"}</p>
                <p className="mt-1 text-sm text-[#4b5470]">{p.tagline.en || "Short line under the name"}</p>
                <p className="mt-2 font-semibold text-[#2440f0]">{p.price !== null ? `AED ${(p.price || 0).toLocaleString("en-US")}` : "Enquire for price"}</p>
                {!p.inStock && <p className="mt-1 text-sm font-semibold text-[#b42318]">Out of stock</p>}
              </div>
            </div>
            <p className="mt-3 text-sm text-[#5b6480]">This is how the product card will look to customers.{!isNew && ` Last changed ${timeAgo(initial.updatedAt)}.`}</p>
          </aside>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Step({ n, title, text, children }: { n: number; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] bg-white p-5 ring-1 ring-[#e3e6ee]">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2440f0] font-display text-sm font-bold text-white">{n}</span>
        <div>
          <h3 className="font-display text-[1.1rem] font-semibold">{title}</h3>
          {text && <p className="text-sm text-[#5b6480]">{text}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Choice({ active, onClick, title, text }: { active: boolean; onClick: () => void; title: string; text: string }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn("flex items-start gap-3 rounded-[14px] border-2 p-4 text-left transition-colors", active ? "border-[#2440f0] bg-[#f6f7ff]" : "border-[#e3e6ee] hover:border-[#2440f0]")}>
      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2", active ? "border-[#2440f0]" : "border-[#c9cfdc]")}>{active && <span className="size-2.5 rounded-full bg-[#2440f0]" />}</span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-[#5b6480]">{text}</span>
      </span>
    </button>
  );
}
