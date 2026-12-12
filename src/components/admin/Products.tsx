"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { ArrowLeft, ArrowRight, Copy, Download, FileSpreadsheet, ImagePlus, Images, Loader2, Pencil, Percent, Plus, Search, Star, Trash2, Undo2, Upload, Wand2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { offerPrice, type AdminData, type AdminProduct, type AdminSpec } from "@/lib/admin/storage";
import { slugify, timeAgo, useAdmin } from "./useAdmin";
import { cutoutImage, shrinkImage } from "./images";
import { downloadTemplate, ImportDialog } from "./ProductImport";
import { sampleSlugs, specNames, withDetails } from "./productDetails";
import { BiField, Btn, Confirm, Field, PageHeader, Pill, Switch, Toggle, useToast } from "./ui";

type Filter = "all" | "live" | "hidden" | "featured" | "offer" | "nophoto";
const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "live", label: "On website" },
  { key: "hidden", label: "Hidden" },
  { key: "featured", label: "Featured" },
  { key: "offer", label: "On offer" },
  { key: "nophoto", label: "No photo" },
];

const MAX_PHOTOS = 8;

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
  discount: 0,
  images: [],
  visible: true,
  featured: false,
  inStock: true,
  updatedAt: Date.now(),
});

const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;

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
  const [importing, setImporting] = useState(false);
  const [clearing, setClearing] = useState(false);
  const samples = data.products.filter((p) => sampleSlugs.has(p.slug));

  const catName = (key: string) => data.categories.find((c) => c.key === key)?.name.en ?? key;

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...data.products]
      .filter((p) => cat === "all" || p.category === cat)
      .filter((p) =>
        filter === "live" ? p.visible : filter === "hidden" ? !p.visible : filter === "featured" ? p.featured : filter === "offer" ? p.discount > 0 && p.price !== null : filter === "nophoto" ? p.images.length === 0 : true,
      )
      .filter((p) => !term || `${p.brand} ${p.name.en} ${p.name.ar}`.toLowerCase().includes(term))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [data.products, q, cat, filter]);

  const commit = (fn: (d: AdminData) => AdminData, log: string) => {
    const ok = save(fn, log);
    if (!ok) toast("Not saved yet: the content is still loading. Try again in a moment.", { tone: "warn" });
    return ok;
  };

  const patch = (slug: string, change: Partial<AdminProduct>, log: string) =>
    commit((d) => ({ ...d, products: d.products.map((p) => (p.slug === slug ? { ...p, ...change, updatedAt: Date.now() } : p)) }), log);

  const openNew = () => {
    setIsNew(true);
    setEditing(blank(cat !== "all" ? cat : data.categories[0]?.key ?? "laptops"));
  };
  const openEdit = (p: AdminProduct) => {
    setIsNew(false);
    setEditing(p);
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

  const removeSamples = () => {
    const before: AdminData = data;
    const n = samples.length;
    if (!commit((d) => ({ ...d, products: d.products.filter((x) => !sampleSlugs.has(x.slug)) }), `Removed ${n} sample products`)) return;
    toast(`${n} sample products removed`, { undo: () => save(() => before, "Brought back the sample products") });
  };

  const duplicate = (p: AdminProduct) => {
    let slug = `${p.slug}-copy`;
    while (data.products.some((x) => x.slug === slug)) slug += "-1";
    const copy = { ...p, slug, name: { en: `${p.name.en} (copy)`, ar: p.name.ar }, visible: false, updatedAt: Date.now() };
    if (commit((d) => ({ ...d, products: [copy, ...d.products] }), `Duplicated “${p.name.en}”`)) toast("Copy made. It stays hidden until you switch it on.");
  };

  return (
    <>
      <PageHeader
        title="Products"
        intro="Add, edit or hide products. Switch a product off to hide it from the website without deleting it."
        action={
          <div className="flex flex-wrap gap-2">
            <Btn tone="plain" size="lg" onClick={() => setImporting(true)}>
              <FileSpreadsheet className="size-5 text-[#1fa463]" aria-hidden /> Import from Excel
            </Btn>
            <Btn size="lg" onClick={openNew}>
              <Plus className="size-5" aria-hidden /> Add a product
            </Btn>
          </div>
        }
      />

      {/* Search and filters */}
      <div className="sticky top-16 z-20 -mx-4 mb-5 grid gap-3 bg-[#f3f4f8]/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex gap-2">
          <label className="relative block flex-1">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#8a91a6]" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or brand…" className="h-13 w-full rounded-[14px] border border-[#d5d9e3] bg-white pl-12 pr-4 text-[1.02rem] outline-none focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15" />
          </label>
          <button type="button" onClick={() => downloadTemplate(data, true)} title="Download all products as Excel" aria-label="Download all products as Excel" className="grid size-13 shrink-0 place-items-center rounded-[14px] border border-[#d5d9e3] bg-white text-[#4b5470] hover:bg-[#eef1ff] hover:text-[#2440f0]">
            <Download className="size-5" aria-hidden />
          </button>
        </div>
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

      {samples.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-[18px] border border-[#f0d9a8] bg-[#fff8e8] p-4">
          <div className="min-w-[16rem] flex-1">
            <p className="font-semibold text-[#0e1430]">{samples.length} sample products came with the website</p>
            <p className="text-sm text-[#5b6480]">Remove them when you are ready to show your own. Products you added yourself stay.</p>
          </div>
          <Btn tone="danger" onClick={() => setClearing(true)}>
            <Trash2 className="size-4" aria-hidden /> Remove sample products
          </Btn>
        </div>
      )}

      <p className="mb-3 text-sm text-[#5b6480]">
        Showing {list.length} of {data.products.length} products
      </p>

      {list.length === 0 ? (
        <div className="rounded-[20px] border-2 border-dashed border-[#d5d9e3] p-10 text-center">
          <p className="font-display text-lg font-semibold">No products match</p>
          <p className="mt-1 text-[#5b6480]">Try a different word or choose “All”.</p>
        </div>
      ) : (
        <motion.ul layout className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence initial={false}>
            {list.map((p) => {
              const onOffer = p.discount > 0 && p.price !== null;
              return (
                <motion.li
                  key={p.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn("group flex flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_1px_2px_rgb(14_20_48/0.05)] ring-1 ring-[#e3e6ee] transition-shadow hover:shadow-[0_18px_40px_-22px_rgb(14_20_48/0.35)]", !p.visible && "opacity-70")}
                >
                  <button type="button" onClick={() => openEdit(p)} className="relative block aspect-[16/11] bg-[linear-gradient(160deg,#f3f5fa,#e4e8f2)]" aria-label={`Edit ${p.brand} ${p.name.en}`}>
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0]} alt="" className="size-full object-contain p-5 transition-transform duration-500 group-hover:scale-[1.04]" />
                    ) : (
                      <span className="grid size-full place-items-center text-[#9aa1b5]">
                        <span className="grid justify-items-center gap-1 text-sm">
                          <ImagePlus className="size-8" aria-hidden /> No photo yet
                        </span>
                      </span>
                    )}
                    <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {onOffer && <span className="rounded-full bg-[#e5484d] px-2.5 py-0.5 text-[0.78rem] font-bold text-white">{p.discount}% off</span>}
                      {!p.visible && <Pill tone="grey">Hidden</Pill>}
                      {!p.inStock && <Pill tone="red">Out of stock</Pill>}
                    </span>
                    {p.images.length > 1 && (
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0e1430]/75 px-2 py-0.5 text-xs font-semibold text-white">
                        <Images className="size-3.5" aria-hidden /> {p.images.length}
                      </span>
                    )}
                  </button>
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-[#5b6480]">
                          {p.brand} · {catName(p.category)}
                        </p>
                        <p className="truncate font-display text-[1.08rem] font-semibold">{p.name.en || "Untitled"}</p>
                        <p className="mt-0.5 flex flex-wrap items-baseline gap-2 font-semibold tabular-nums">
                          {p.price === null ? (
                            <span className="text-[#2440f0]">Ask for price</span>
                          ) : onOffer ? (
                            <>
                              <span className="text-[#2440f0]">{aed(offerPrice(p.price, p.discount))}</span>
                              <span className="text-sm font-normal text-[#8a91a6] line-through">{aed(p.price)}</span>
                            </>
                          ) : (
                            <span className="text-[#2440f0]">{aed(p.price)}</span>
                          )}
                        </p>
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
                        <Btn tone="plain" onClick={() => openEdit(p)} className="min-h-10 px-3">
                          <Pencil className="size-4" aria-hidden /> Edit
                        </Btn>
                      </span>
                    </div>
                  </div>
                </motion.li>
              );
            })}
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
              let ok: boolean;
              if (isNew) {
                let slug = slugify(`${p.brand} ${p.name.en}`);
                while (data.products.some((x) => x.slug === slug)) slug += "-2";
                ok = commit((d) => ({ ...d, products: [{ ...p, slug, updatedAt: Date.now() }, ...d.products] }), `Added “${p.brand} ${p.name.en}”`);
                if (ok) toast(`“${p.name.en}” added`);
              } else {
                ok = commit((d) => ({ ...d, products: d.products.map((x) => (x.slug === p.slug ? { ...p, updatedAt: Date.now() } : x)) }), `Edited “${p.brand} ${p.name.en}”`);
                if (ok) toast("Changes saved");
              }
              if (ok) close();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {importing && (
          <ImportDialog
            data={data}
            onClose={() => setImporting(false)}
            onImport={(items, log) =>
              commit((d) => {
                const bySlug = new Map(items.filter((i) => d.products.some((p) => p.slug === i.slug)).map((i) => [i.slug, i]));
                const added = items.filter((i) => !bySlug.has(i.slug));
                return { ...d, products: [...added, ...d.products.map((p) => bySlug.get(p.slug) ?? p)] };
              }, log)
            }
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
      <Confirm
        open={clearing}
        title={`Remove ${samples.length} sample products?`}
        text="Every product the website came with is deleted, including any you have edited. Products you added or imported yourself stay. Department pages with no products show a short note asking visitors to get in touch."
        confirmLabel="Remove them"
        onConfirm={removeSamples}
        onClose={() => setClearing(false)}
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

function Editor({ initial, isNew, data, onClose, onSave }: { initial: AdminProduct; isNew: boolean; data: AdminData; onClose: () => void; onSave: (p: AdminProduct) => void }) {
  const [p, setP] = useState(() => withDetails(initial));
  const [drag, setDrag] = useState(false);
  const [busy, setBusy] = useState(0);
  const [tried, setTried] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const set = (change: Partial<AdminProduct>) => setP((x) => ({ ...x, ...change }));
  // Cut-out photo -> the photo before its background was removed (this visit only).
  const [originals, setOriginals] = useState<Record<string, string>>({});
  const [working, setWorking] = useState<string | null>(null);
  const [autoCut, setAutoCut] = useState(() => {
    try {
      return localStorage.getItem("bp-admin-autocut") !== "off";
    } catch {
      return true;
    }
  });
  const toggleAuto = (v: boolean) => {
    setAutoCut(v);
    try {
      localStorage.setItem("bp-admin-autocut", v ? "on" : "off");
    } catch {
      /* ignore */
    }
  };

  const busyNote = "Its background is too busy to remove automatically. Photos on a plain wall, table or white sheet work best.";

  /** Remove the background of one photo already in the list. */
  const cutOne = async (src: string) => {
    setWorking(src);
    try {
      const r = await cutoutImage(src);
      if (!r.removed) {
        toast(r.reason === "nothing" ? "This photo already has no background to remove." : r.reason === "error" ? "This photo could not be edited here." : busyNote, { tone: "warn" });
        return;
      }
      setOriginals((o) => ({ ...o, [r.src]: src }));
      setP((x) => ({ ...x, images: x.images.map((im) => (im === src ? r.src : im)) }));
      toast("Background removed");
    } finally {
      setWorking(null);
    }
  };
  const restore = (src: string) => {
    const orig = originals[src];
    if (!orig) return;
    setP((x) => ({ ...x, images: x.images.map((im) => (im === src ? orig : im)) }));
  };

  const missing = [!p.name.en.trim() && "a product name", !p.brand.trim() && "a brand"].filter(Boolean) as string[];

  const addFiles = async (files: FileList | File[] | null | undefined) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return toast("Please choose photos (JPG, PNG or WebP).", { tone: "warn" });
    const room = MAX_PHOTOS - p.images.length;
    if (room <= 0) return toast(`A product can have up to ${MAX_PHOTOS} photos.`, { tone: "warn" });
    const take = list.slice(0, room);
    setBusy(take.length);
    const out: string[] = [];
    const cut: Record<string, string> = {};
    let busyCount = 0;
    for (const f of take) {
      try {
        const small = await shrinkImage(f, 1200, 0.9);
        if (autoCut) {
          const r = await cutoutImage(small);
          if (r.removed) {
            cut[r.src] = small;
            out.push(r.src);
          } else {
            if (r.reason === "busy") busyCount++;
            out.push(small);
          }
        } else out.push(small);
      } catch {
        toast(`“${f.name}” could not be opened.`, { tone: "warn" });
      }
      setBusy((n) => n - 1);
    }
    setOriginals((o) => ({ ...o, ...cut }));
    setP((x) => ({ ...x, images: [...x.images, ...out] }));
    if (busyCount) toast(`${busyCount === 1 ? "One photo was" : `${busyCount} photos were`} kept as taken. ${busyNote}`, { tone: "warn" });
    if (list.length > room) toast(`Only ${room} more photo${room === 1 ? "" : "s"} fit. A product can have up to ${MAX_PHOTOS}.`, { tone: "warn" });
  };

  const makeCover = (i: number) => setP((x) => ({ ...x, images: [x.images[i], ...x.images.filter((_, k) => k !== i)] }));
  const shift = (i: number, dir: -1 | 1) =>
    setP((x) => {
      const imgs = [...x.images];
      const j = i + dir;
      if (j < 0 || j >= imgs.length) return x;
      [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
      return { ...x, images: imgs };
    });

  const submit = () => {
    setTried(true);
    if (missing.length) return;
    const clean = (list: string[] | undefined) => (list ?? []).map((x) => x.trim());
    const en = clean(p.highlights?.en);
    const ar = clean(p.highlights?.ar);
    onSave({
      ...p,
      discount: p.price === null ? 0 : p.discount,
      model: (p.model ?? "").trim(),
      highlights: { en: en.filter(Boolean), ar: en.map((x, i) => (x ? ar[i] ?? "" : "")).filter((_, i) => en[i]) },
      specs: (p.specs ?? []).filter((x) => x.value.en.trim()).map((x) => ({ key: x.key, value: { en: x.value.en.trim(), ar: x.value.ar.trim() } })),
    });
  };

  const catName = data.categories.find((c) => c.key === p.category)?.name.en ?? "";
  const final = p.price !== null ? offerPrice(p.price, p.discount) : null;
  const onOffer = p.price !== null && p.discount > 0;

  return (
    <motion.div className="fixed inset-0 z-[60] flex justify-end bg-[#0e1430]/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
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
            <Btn onClick={submit} disabled={busy > 0}>
              {isNew ? "Add product" : "Save changes"}
            </Btn>
          </div>
        </div>

        <div className="grid flex-1 gap-6 overflow-y-auto p-4 md:p-6 lg:grid-cols-[1fr_20rem]">
          <div className="grid content-start gap-5">
            {tried && missing.length > 0 && (
              <p role="alert" className="rounded-[14px] bg-[#fdecec] px-4 py-3 text-[#b42318]">
                Please add {missing.join(" and ")} before saving.
              </p>
            )}

            <Step n={1} title="Photos" text={`Optional. Add up to ${MAX_PHOTOS} photos. The first one is the cover customers see first.`}>
              <div
                onDragOver={(e) => (e.preventDefault(), setDrag(true))}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  addFiles(e.dataTransfer.files);
                }}
                className={cn("rounded-[16px] border-2 border-dashed p-3 transition-colors", drag ? "border-[#2440f0] bg-[#eef1ff]" : "border-[#d5d9e3] bg-[#fafbfd]")}
              >
                {p.images.length > 0 && (
                  <Reorder.Group axis="x" values={p.images} onReorder={(images) => set({ images })} className="mb-3 flex flex-wrap gap-3">
                    {p.images.map((src, i) => (
                      <Reorder.Item key={src} value={src} className={cn("group relative w-[7.5rem] cursor-grab overflow-hidden rounded-[14px] bg-white ring-1 active:cursor-grabbing", i === 0 ? "ring-2 ring-[#2440f0]" : "ring-[#e3e6ee]")}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt={`Photo ${i + 1}`} draggable={false} className="aspect-square w-full bg-[conic-gradient(#eef0f4_25%,#fff_0_50%,#eef0f4_0_75%,#fff_0)] bg-[length:16px_16px] object-contain p-2" />
                        {working === src && (
                          <span className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-semibold text-[#2440f0]">
                            <Loader2 className="size-6 animate-spin" aria-hidden />
                          </span>
                        )}
                        {i === 0 ? (
                          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#2440f0] px-2 py-0.5 text-[0.7rem] font-bold text-white">Cover</span>
                        ) : (
                          <button type="button" onClick={() => makeCover(i)} className="absolute left-1.5 top-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[0.7rem] font-bold text-[#2440f0] shadow ring-1 ring-[#dfe3ee] hover:bg-[#2440f0] hover:text-white">
                            Make cover
                          </button>
                        )}
                        <button type="button" onClick={() => set({ images: p.images.filter((_, k) => k !== i) })} aria-label={`Remove photo ${i + 1}`} className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-[#c62828] shadow ring-1 ring-[#dfe3ee] hover:bg-[#fdecec]">
                          <X className="size-4" aria-hidden />
                        </button>
                        <span className="flex border-t border-[#eef0f4]">
                          {originals[src] ? (
                            <button type="button" onClick={() => restore(src)} title="Put the original background back" aria-label={`Put back the original background of photo ${i + 1}`} className="grid h-8 flex-1 place-items-center text-[#5b6480] hover:bg-[#f3f4f8]">
                              <Undo2 className="size-4" aria-hidden />
                            </button>
                          ) : (
                            <button type="button" onClick={() => cutOne(src)} disabled={Boolean(working)} title="Remove background" aria-label={`Remove the background of photo ${i + 1}`} className="grid h-8 flex-1 place-items-center text-[#2440f0] hover:bg-[#eef1ff] disabled:opacity-40">
                              <Wand2 className="size-4" aria-hidden />
                            </button>
                          )}
                          <button type="button" onClick={() => shift(i, -1)} disabled={i === 0} aria-label={`Move photo ${i + 1} left`} className="grid h-8 flex-1 place-items-center text-[#5b6480] hover:bg-[#f3f4f8] disabled:opacity-30">
                            <ArrowLeft className="size-4" aria-hidden />
                          </button>
                          <button type="button" onClick={() => shift(i, 1)} disabled={i === p.images.length - 1} aria-label={`Move photo ${i + 1} right`} className="grid h-8 flex-1 place-items-center text-[#5b6480] hover:bg-[#f3f4f8] disabled:opacity-30">
                            <ArrowRight className="size-4" aria-hidden />
                          </button>
                        </span>
                      </Reorder.Item>
                    ))}
                    {Array.from({ length: busy }, (_, k) => (
                      <li key={`busy-${k}`} className="grid aspect-square w-[7.5rem] animate-pulse place-items-center rounded-[14px] bg-[#e8ebf3] text-xs text-[#5b6480]">
                        Preparing…
                      </li>
                    ))}
                  </Reorder.Group>
                )}
                <div className="flex flex-col items-center gap-2 py-4 text-center sm:flex-row sm:justify-center sm:gap-4">
                  <ImagePlus className="size-8 text-[#9aa1b5]" aria-hidden />
                  <p className="text-[#4b5470]">{p.images.length ? "Drag more photos here, or" : "Drag photos here, or"}</p>
                  <Btn onClick={() => fileRef.current?.click()} disabled={p.images.length >= MAX_PHOTOS}>
                    <Upload className="size-4" aria-hidden /> Choose photos
                  </Btn>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      addFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </div>
                {p.images.length > 1 && <p className="pb-1 text-center text-xs text-[#8a91a6]">Drag photos to change the order, or tap “Make cover”.</p>}
              </div>
              <div className="mt-3 flex items-center justify-between gap-4 rounded-[14px] bg-[linear-gradient(135deg,#eef1ff,#f8f9ff)] p-3.5 ring-1 ring-[#dfe4ff]">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#2440f0] text-white">
                    <Wand2 className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">Remove backgrounds automatically</span>
                    <span className="block text-sm text-[#5b6480]">New photos get a clean, see-through background. Use the wand on a photo to do it later, or the arrow to undo.</span>
                  </span>
                </span>
                <Switch checked={autoCut} onChange={toggleAuto} label="Remove backgrounds automatically" />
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

            <Step n={4} title="Price and offer">
              <div className="grid gap-3 sm:grid-cols-2">
                <Choice active={p.price === null} onClick={() => set({ price: null })} title="Ask for price" text="Customers message you for the price" />
                <Choice active={p.price !== null} onClick={() => set({ price: p.price ?? 0 })} title="Show a price" text="The price appears on the website" />
              </div>
              {p.price !== null && (
                <div className="mt-4 grid gap-4">
                  <div className="max-w-xs">
                    <Field label="Price in AED" inputMode="decimal" value={p.price ? String(p.price) : ""} onChange={(v) => set({ price: Number(v.replace(/[^0-9.]/g, "")) || 0 })} placeholder="2499" />
                  </div>
                  <div className="rounded-[16px] bg-[linear-gradient(135deg,#fff5f5,#fff)] p-4 ring-1 ring-[#f6d5d5]">
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-[12px] bg-[#e5484d] text-white">
                          <Percent className="size-5" aria-hidden />
                        </span>
                        <span>
                          <span className="block font-semibold">Put this product on offer</span>
                          <span className="block text-sm text-[#5b6480]">Shows the old price crossed out and the new price.</span>
                        </span>
                      </span>
                      <Switch checked={p.discount > 0} onChange={(on) => set({ discount: on ? p.discount || 10 : 0 })} label="Put this product on offer" />
                    </div>
                    <AnimatePresence initial={false}>
                      {p.discount > 0 && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="mt-4 flex flex-wrap items-center gap-2">
                            {[5, 10, 15, 20, 25, 30, 40, 50].map((d) => (
                              <button key={d} type="button" aria-pressed={p.discount === d} onClick={() => set({ discount: d })} className={cn("min-h-10 rounded-full px-3.5 font-semibold tabular-nums transition-colors", p.discount === d ? "bg-[#e5484d] text-white" : "bg-white ring-1 ring-[#f0c9c9] hover:bg-[#fff0f0]")}>
                                {d}%
                              </button>
                            ))}
                            <label className="flex items-center gap-1.5 rounded-full bg-white px-3 ring-1 ring-[#f0c9c9]">
                              <span className="text-sm text-[#5b6480]">Other</span>
                              <input inputMode="numeric" value={p.discount} onChange={(e) => set({ discount: Math.min(90, Math.max(0, Number(e.target.value.replace(/[^0-9]/g, "")) || 0)) })} className="h-10 w-12 bg-transparent text-center font-semibold tabular-nums outline-none" aria-label="Offer percent" />
                              <span className="font-semibold">%</span>
                            </label>
                          </div>
                          {final !== null && p.price ? (
                            <p className="mt-3 text-[1.02rem]">
                              Customers see <b className="tabular-nums text-[#e5484d]">{aed(final)}</b> instead of <span className="tabular-nums text-[#8a91a6] line-through">{aed(p.price)}</span>, saving {aed(p.price - final)}.
                            </p>
                          ) : (
                            <p className="mt-3 text-sm text-[#8a5a00]">Enter the price above to see the offer price.</p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </Step>

            <Step n={5} title="Description" text="Tell customers what it is good for. Two or three sentences are enough.">
              <BiField label="Description" multiline value={p.description} onChange={(description) => set({ description })} />
            </Step>

            <Step n={6} title="Model, key features and specifications" text="Shown on the product page. Leave anything empty that you do not know.">
              <div className="grid gap-5">
                <div className="max-w-sm">
                  <Field label="Model" value={p.model ?? ""} onChange={(model) => set({ model })} placeholder="For example: 15-FD0000" />
                </div>
                <BiField
                  label="Key features (one per line)"
                  multiline
                  value={{ en: (p.highlights?.en ?? []).join("\n"), ar: (p.highlights?.ar ?? []).join("\n") }}
                  onChange={(v) => set({ highlights: { en: v.en.split("\n"), ar: v.ar.split("\n") } })}
                  help="Write each feature on its own line, in the same order in both languages."
                />
                <SpecsEditor specs={p.specs ?? []} onChange={(specs) => set({ specs })} />
              </div>
            </Step>

            <Step n={7} title="Show on the website">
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
            <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_20px_40px_-28px_rgb(14_20_48/0.4)] ring-1 ring-[#e3e6ee]">
              <div className="relative aspect-square bg-[linear-gradient(160deg,#e9ecf4,#dfe1ea)]">
                {p.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.images[0]} alt="" className="size-full object-contain p-6" />
                ) : (
                  <div className="grid size-full place-items-center text-[#8a91a6]">No photo yet</div>
                )}
                {onOffer && <span className="absolute left-3 top-3 rounded-full bg-[#e5484d] px-2.5 py-1 text-[0.78rem] font-bold text-white">{p.discount}% off</span>}
                {p.images.length > 1 && (
                  <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                    {p.images.map((_, i) => (
                      <span key={i} className={cn("size-1.5 rounded-full", i === 0 ? "bg-[#0e1430]" : "bg-[#0e1430]/25")} />
                    ))}
                  </span>
                )}
              </div>
              <div className="p-4">
                <p className="text-sm text-[#5b6480]">
                  {p.brand || "Brand"}, {catName}
                </p>
                <p className="font-display text-xl font-bold">{p.name.en || "Product name"}</p>
                <p className="mt-1 text-sm text-[#4b5470]">{p.tagline.en || "Short line under the name"}</p>
                <p className="mt-2 flex flex-wrap items-baseline gap-2 font-semibold">
                  {p.price === null || final === null ? (
                    "Enquire for price"
                  ) : onOffer ? (
                    <>
                      <span className="tabular-nums">{aed(final)}</span>
                      <span className="text-sm font-normal tabular-nums text-[#8a91a6] line-through">{aed(p.price)}</span>
                    </>
                  ) : (
                    <span className="tabular-nums">{aed(p.price)}</span>
                  )}
                </p>
                {!p.inStock && <p className="mt-1 text-sm font-semibold text-[#b42318]">Out of stock</p>}
              </div>
            </div>
            <p className="mt-3 text-sm text-[#5b6480]">This is how the product card looks to customers.{!isNew && ` Last changed ${timeAgo(initial.updatedAt)}.`}</p>
          </aside>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Step({ n, title, text, children }: { n: number; title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[20px] bg-white p-5 shadow-[0_1px_2px_rgb(14_20_48/0.04)] ring-1 ring-[#e3e6ee]">
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#2440f0,#4a63ff)] font-display text-sm font-bold text-white shadow-[0_6px_14px_-6px_#2440f0]">{n}</span>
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

function SpecsEditor({ specs, onChange }: { specs: AdminSpec[]; onChange: (s: AdminSpec[]) => void }) {
  const used = new Set(specs.map((s) => s.key));
  const free = specNames.filter((n) => !used.has(n.key));
  const update = (i: number, change: Partial<AdminSpec>) => onChange(specs.map((s, k) => (k === i ? { ...s, ...change } : s)));
  const input = "h-11 w-full rounded-[10px] bg-white px-3 ring-1 ring-[#d5d9e3] outline-none focus:ring-2 focus:ring-[#2440f0]";
  return (
    <div>
      <p className="mb-1.5 font-semibold text-[#0e1430]">Specifications</p>
      {specs.length === 0 && <p className="mb-3 text-sm text-[#5b6480]">No specifications yet.</p>}
      <ul className="grid gap-2">
        {specs.map((s, i) => (
          <li key={`${s.key}-${i}`} className="grid gap-2 rounded-[14px] bg-[#fafbfd] p-3 ring-1 ring-[#e3e6ee] md:grid-cols-[12rem_1fr_1fr_auto] md:items-center">
            <select aria-label={`Specification ${i + 1} name`} value={s.key} onChange={(e) => update(i, { key: e.target.value })} className={input}>
              {specNames
                .filter((n) => n.key === s.key || !used.has(n.key))
                .map((n) => (
                  <option key={n.key} value={n.key}>
                    {n.en}
                  </option>
                ))}
            </select>
            <input aria-label={`${specNames.find((n) => n.key === s.key)?.en ?? "Value"} in English`} placeholder="English" value={s.value.en} onChange={(e) => update(i, { value: { ...s.value, en: e.target.value } })} className={input} />
            <input aria-label={`${specNames.find((n) => n.key === s.key)?.en ?? "Value"} in Arabic`} placeholder="العربية (optional)" dir="rtl" value={s.value.ar} onChange={(e) => update(i, { value: { ...s.value, ar: e.target.value } })} className={input} />
            <button type="button" onClick={() => onChange(specs.filter((_, k) => k !== i))} aria-label={`Remove ${specNames.find((n) => n.key === s.key)?.en ?? "specification"}`} className="grid size-11 place-items-center rounded-[10px] text-[#c62828] hover:bg-[#fdecec]">
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {free.length > 0 && (
        <Btn tone="plain" className="mt-3" onClick={() => onChange([...specs, { key: free[0].key, value: { en: "", ar: "" } }])}>
          <Plus className="size-4" aria-hidden /> Add specification
        </Btn>
      )}
      <p className="mt-2 text-sm text-[#5b6480]">The Arabic value can stay empty for numbers and model names; the English one is shown instead.</p>
    </div>
  );
}
