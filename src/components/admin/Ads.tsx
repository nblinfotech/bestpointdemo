"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, ArrowUp, CalendarDays, Copy, ImagePlus, LayoutTemplate, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { adIsLive, type AdBanner, type AdPlacement, type AdminData } from "@/lib/admin/storage";
import { useAdmin } from "./useAdmin";
import { shrinkImage } from "./images";
import { BiField, Btn, Card, Confirm, Field, PageHeader, Pill, Switch, useToast } from "./ui";
import { asset } from "@/lib/asset";

export const placements: { key: AdPlacement; label: string; text: string }[] = [
  { key: "home-top", label: "Homepage, under the big slides", text: "The first thing visitors see after the slides. Best for your main offer." },
  { key: "home-middle", label: "Homepage, after featured products", text: "Halfway down the homepage." },
  { key: "showroom", label: "Showroom, above the products", text: "Top of the page that lists all products." },
];

const themes: { key: AdBanner["theme"]; label: string; box: string; cta: string; chip: string }[] = [
  { key: "navy", label: "Navy", box: "bg-[#0e1430] text-white", cta: "bg-[#ffd31a] text-[#0e1430]", chip: "bg-white/10 text-[#ffd31a]" },
  { key: "cobalt", label: "Blue", box: "bg-[#2440f0] text-white", cta: "bg-[#ffd31a] text-[#0e1430]", chip: "bg-white/15 text-white" },
  { key: "yellow", label: "Yellow", box: "bg-[#ffd31a] text-[#0e1430]", cta: "bg-[#0e1430] text-white", chip: "bg-[#0e1430] text-[#ffd31a]" },
  { key: "light", label: "White", box: "bg-white text-[#0e1430] ring-1 ring-[#e3e6ee]", cta: "bg-[#2440f0] text-white", chip: "bg-[#eef1ff] text-[#2440f0]" },
];

const blankAd = (placement: AdPlacement): AdBanner => ({
  id: `ad-${Date.now()}`,
  style: "designed",
  label: { en: "Offer", ar: "عرض" },
  title: { en: "", ar: "" },
  text: { en: "", ar: "" },
  cta: { en: "Shop now", ar: "تسوّق الآن" },
  link: "/products",
  image: "",
  mobileImage: "",
  theme: "navy",
  placement,
  active: true,
  starts: "",
  ends: "",
});

export function AdsAdmin() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const [editing, setEditing] = useState<{ ad: AdBanner; isNew: boolean } | null>(null);
  const [deleting, setDeleting] = useState<AdBanner | null>(null);
  const live = data.ads.filter((a) => adIsLive(a)).length;

  const move = (ad: AdBanner, dir: -1 | 1) =>
    save((d) => {
      const list = [...d.ads];
      const same = list.filter((a) => a.placement === ad.placement);
      const k = same.findIndex((a) => a.id === ad.id);
      const other = same[k + dir];
      if (!other) return d;
      const i = list.findIndex((a) => a.id === ad.id);
      const j = list.findIndex((a) => a.id === other.id);
      [list[i], list[j]] = [list[j], list[i]];
      return { ...d, ads: list };
    }, `Moved the “${ad.title.en}” banner ${dir < 0 ? "up" : "down"}`);

  const remove = (ad: AdBanner) => {
    const before: AdminData = data;
    save((d) => ({ ...d, ads: d.ads.filter((a) => a.id !== ad.id) }), `Deleted the “${ad.title.en}” banner`);
    toast("Banner deleted", { undo: () => save(() => before, `Restored the “${ad.title.en}” banner`) });
  };

  return (
    <>
      <PageHeader
        title="Ad banners"
        intro="Promote offers, new arrivals or services with banners on the website. Several banners in the same place take turns."
        action={
          <Btn size="lg" onClick={() => setEditing({ ad: blankAd("home-top"), isNew: true })}>
            <Plus className="size-5" aria-hidden /> New banner
          </Btn>
        }
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { n: data.ads.length, l: "Banners in total" },
          { n: live, l: "Showing on the website" },
          { n: data.ads.length - live, l: "Switched off or scheduled" },
        ].map((s) => (
          <div key={s.l} className="rounded-[18px] bg-white p-4 ring-1 ring-[#e3e6ee]">
            <p className="font-display text-[1.8rem] font-bold leading-none tabular-nums">{s.n}</p>
            <p className="mt-1.5 text-sm text-[#5b6480]">{s.l}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6">
        {placements.map((pl) => {
          const ads = data.ads.filter((a) => a.placement === pl.key);
          return (
            <Card key={pl.key}>
              <div className="mb-4 flex flex-wrap items-start gap-4">
                <PlacementMap placement={pl.key} />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[1.12rem] font-semibold">{pl.label}</h2>
                  <p className="text-sm text-[#5b6480]">{pl.text}</p>
                </div>
                <Btn tone="ghost" onClick={() => setEditing({ ad: blankAd(pl.key), isNew: true })}>
                  <Plus className="size-4" aria-hidden /> Add here
                </Btn>
              </div>
              {ads.length === 0 ? (
                <p className="rounded-[14px] border-2 border-dashed border-[#d5d9e3] p-6 text-center text-[#5b6480]">No banner here. Nothing shows in this spot.</p>
              ) : (
                <ul className="grid gap-3">
                  {ads.map((ad, k) => {
                    const on = adIsLive(ad);
                    return (
                      <li key={ad.id} className="flex flex-wrap items-center gap-3 rounded-[16px] p-2.5 ring-1 ring-[#e3e6ee] md:flex-nowrap">
                        <button type="button" onClick={() => setEditing({ ad, isNew: false })} className="w-full shrink-0 md:w-64" aria-label={`Edit ${ad.title.en || "banner"}`}>
                          <MiniAd ad={ad} />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display font-semibold">{ad.title.en || "Untitled banner"}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#5b6480]">
                            {on ? <Pill tone="green">Showing</Pill> : ad.active ? <Pill tone="blue">Scheduled</Pill> : <Pill tone="grey">Off</Pill>}
                            {(ad.starts || ad.ends) && (
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays className="size-3.5" aria-hidden />
                                {ad.starts || "now"} → {ad.ends || "no end"}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <IconBtn label="Move up" disabled={k === 0} onClick={() => move(ad, -1)}>
                            <ArrowUp className="size-5" aria-hidden />
                          </IconBtn>
                          <IconBtn label="Move down" disabled={k === ads.length - 1} onClick={() => move(ad, 1)}>
                            <ArrowDown className="size-5" aria-hidden />
                          </IconBtn>
                          <IconBtn
                            label="Duplicate"
                            onClick={() => {
                              save((d) => ({ ...d, ads: [...d.ads, { ...ad, id: `ad-${Date.now()}`, active: false, title: { ...ad.title, en: `${ad.title.en} (copy)` } }] }), `Duplicated the “${ad.title.en}” banner`);
                              toast("Copy made. It stays off until you switch it on.");
                            }}
                          >
                            <Copy className="size-[1.1rem]" aria-hidden />
                          </IconBtn>
                          <IconBtn label="Delete" danger onClick={() => setDeleting(ad)}>
                            <Trash2 className="size-[1.1rem]" aria-hidden />
                          </IconBtn>
                          <Switch checked={ad.active} label={`Show ${ad.title.en}`} onChange={(active) => save((d) => ({ ...d, ads: d.ads.map((a) => (a.id === ad.id ? { ...a, active } : a)) }), `${active ? "Switched on" : "Switched off"} the “${ad.title.en}” banner`)} />
                          <Btn tone="plain" className="ml-1 min-h-10 px-3" onClick={() => setEditing({ ad, isNew: false })}>
                            <Pencil className="size-4" aria-hidden /> Edit
                          </Btn>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          );
        })}
      </div>

      <AnimatePresence>
        {editing && (
          <AdEditor
            key={editing.ad.id}
            initial={editing.ad}
            isNew={editing.isNew}
            data={data}
            onClose={() => setEditing(null)}
            onSave={(ad) => {
              const ok = save(
                (d) => ({ ...d, ads: editing.isNew ? [...d.ads, ad] : d.ads.map((a) => (a.id === ad.id ? ad : a)) }),
                editing.isNew ? `Added the “${ad.title.en}” banner` : `Edited the “${ad.title.en}” banner`,
              );
              if (!ok) toast("The browser is out of space for pictures. Use a smaller banner image.", { tone: "warn" });
              else toast(editing.isNew ? "Banner added" : "Banner saved");
              setEditing(null);
            }}
          />
        )}
      </AnimatePresence>

      <Confirm open={Boolean(deleting)} title="Delete this banner?" text="If you only want to hide it for now, use its switch instead." confirmLabel="Delete" onConfirm={() => deleting && remove(deleting)} onClose={() => setDeleting(null)} />
    </>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className={cn("grid size-10 place-items-center rounded-[10px] text-[#5b6480] disabled:opacity-30", danger ? "hover:bg-[#fdecec] hover:text-[#c62828]" : "hover:bg-[#f3f4f8] hover:text-[#0e1430]")}>
      {children}
    </button>
  );
}

/** A tiny page sketch with the banner's spot highlighted. */
function PlacementMap({ placement, className }: { placement: AdPlacement; className?: string }) {
  const block = (on: boolean, h: string) => <span className={cn("block rounded-[3px]", h, on ? "bg-[#ffd31a]" : "bg-[#dfe3ee]")} />;
  return (
    <span aria-hidden className={cn("grid w-14 shrink-0 gap-1 rounded-[8px] bg-white p-1.5 ring-1 ring-[#e3e6ee]", className)}>
      {placement === "showroom" ? (
        <>
          <span className="block h-3 rounded-[3px] bg-[#0e1430]" />
          {block(true, "h-2")}
          <span className="grid grid-cols-3 gap-0.5">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="block h-2.5 rounded-[2px] bg-[#dfe3ee]" />
            ))}
          </span>
        </>
      ) : (
        <>
          <span className="block h-4 rounded-[3px] bg-[#0e1430]" />
          {block(placement === "home-top", "h-2")}
          <span className="block h-3 rounded-[3px] bg-[#dfe3ee]" />
          {block(placement === "home-middle", "h-2")}
          <span className="block h-2 rounded-[3px] bg-[#dfe3ee]" />
        </>
      )}
    </span>
  );
}

function MiniAd({ ad }: { ad: AdBanner }) {
  if (ad.style === "image") {
    return ad.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={asset(ad.image)} alt="" className="aspect-[16/6] w-full rounded-[12px] object-cover" />
    ) : (
      <span className="grid aspect-[16/6] w-full place-items-center rounded-[12px] bg-[#eef0f4] text-sm text-[#8a91a6]">No image yet</span>
    );
  }
  const t = themes.find((x) => x.key === ad.theme) ?? themes[0];
  return (
    <span className={cn("grid aspect-[16/6] w-full grid-cols-[1.3fr_1fr] items-center overflow-hidden rounded-[12px] text-left", t.box)}>
      <span className="min-w-0 px-3">
        <span className="line-clamp-2 font-display text-[0.8rem] font-bold leading-tight">{ad.title.en || "Banner title"}</span>
        <span className={cn("mt-1 inline-block rounded-full px-2 py-0.5 text-[0.6rem] font-semibold", t.cta)}>{ad.cta.en || "Button"}</span>
      </span>
      {ad.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={asset(ad.image)} alt="" className="h-full w-full object-contain p-1.5" />
      ) : (
        <span />
      )}
    </span>
  );
}

function AdEditor({ initial, isNew, data, onClose, onSave }: { initial: AdBanner; isNew: boolean; data: AdminData; onClose: () => void; onSave: (a: AdBanner) => void }) {
  const [ad, setAd] = useState(initial);
  const [tried, setTried] = useState(false);
  const [picker, setPicker] = useState(false);
  const toast = useToast();
  const set = (c: Partial<AdBanner>) => setAd((a) => ({ ...a, ...c }));
  const t = themes.find((x) => x.key === ad.theme) ?? themes[0];
  const missing = ad.style === "designed" ? (!ad.title.en.trim() ? "a title" : "") : !ad.image ? "a banner image" : "";
  const datesBad = Boolean(ad.starts && ad.ends && ad.ends < ad.starts);

  const upload = async (file: File | undefined, key: "image" | "mobileImage") => {
    if (!file) return;
    try {
      set({ [key]: await shrinkImage(file, ad.style === "image" ? 1800 : 1000, 0.85) });
    } catch {
      toast("That file could not be opened. Choose a JPG, PNG or WebP picture.", { tone: "warn" });
    }
  };

  return (
    <motion.div className="fixed inset-0 z-[60] flex justify-end bg-[#0e1430]/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={isNew ? "New banner" : "Edit banner"}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 340, damping: 38 }}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-4xl flex-col bg-[#f3f4f8]"
      >
        <div className="flex items-center gap-3 border-b border-[#e3e6ee] bg-white px-4 py-3 md:px-6">
          <button type="button" onClick={onClose} aria-label="Close without saving" className="grid size-11 place-items-center rounded-[12px] hover:bg-[#eef1ff]">
            <X className="size-6" aria-hidden />
          </button>
          <h2 className="font-display text-xl font-bold">{isNew ? "New banner" : "Edit banner"}</h2>
          <div className="ml-auto flex gap-2">
            <Btn tone="plain" onClick={onClose} className="hidden sm:inline-flex">
              Cancel
            </Btn>
            <Btn
              onClick={() => {
                setTried(true);
                if (!missing && !datesBad) onSave(ad);
              }}
            >
              {isNew ? "Add banner" : "Save banner"}
            </Btn>
          </div>
        </div>

        <div className="grid flex-1 content-start gap-5 overflow-y-auto p-4 md:p-6">
          {/* Live preview */}
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#5b6480]">Preview</p>
            {ad.style === "image" ? (
              ad.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={asset(ad.image)} alt="" className="w-full rounded-[22px] shadow-lg" />
              ) : (
                <div className="grid aspect-[16/5] place-items-center rounded-[22px] border-2 border-dashed border-[#c9cfdc] bg-white text-[#5b6480]">Your banner image shows here</div>
              )
            ) : (
              <div className={cn("relative grid overflow-hidden rounded-[22px] md:grid-cols-[1.15fr_1fr]", t.box)}>
                <div className="flex flex-col items-start justify-center gap-2.5 p-6 md:p-9">
                  {ad.label.en && <span className={cn("rounded-full px-3 py-1 text-[0.78rem] font-semibold", t.chip)}>{ad.label.en}</span>}
                  <p className="font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-bold leading-[1.08]">{ad.title.en || "Your banner title"}</p>
                  {ad.text.en && <p className="max-w-[40ch] opacity-80">{ad.text.en}</p>}
                  {ad.cta.en && (
                    <span className={cn("mt-1 inline-flex min-h-11 items-center gap-2 rounded-[10px] px-5 font-display font-semibold", t.cta)}>
                      {ad.cta.en} <ArrowRight className="size-4" aria-hidden />
                    </span>
                  )}
                </div>
                <div className="relative h-44 md:h-auto md:min-h-[14rem]">
                  {ad.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset(ad.image)} alt="" className="absolute inset-4 size-[calc(100%-2rem)] object-contain" />
                  ) : (
                    <span className="absolute inset-4 grid place-items-center rounded-[14px] border-2 border-dashed border-current/30 text-sm opacity-60">Picture</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {tried && (missing || datesBad) && (
            <p role="alert" className="rounded-[14px] bg-[#fdecec] px-4 py-3 text-[#b42318]">
              {missing ? `Please add ${missing} before saving.` : "The end date is before the start date."}
            </p>
          )}

          <Card title="1. Banner type">
            <div className="grid gap-3 sm:grid-cols-2">
              <TypeChoice active={ad.style === "designed"} onClick={() => set({ style: "designed" })} icon={LayoutTemplate} title="Designed for me" text="Type a title and pick a picture. The layout is done for you." />
              <TypeChoice active={ad.style === "image"} onClick={() => set({ style: "image" })} icon={ImagePlus} title="My own banner image" text="Upload a finished banner made in Canva or Photoshop." />
            </div>
          </Card>

          {ad.style === "designed" ? (
            <>
              <Card title="2. Words">
                <div className="grid gap-4">
                  <BiField label="Small label" value={ad.label} onChange={(label) => set({ label })} help="For example “Offer”, “New” or “This week only”." />
                  <BiField label="Title" value={ad.title} onChange={(title) => set({ title })} />
                  <BiField label="Short text" multiline value={ad.text} onChange={(text) => set({ text })} />
                  <BiField label="Button words" value={ad.cta} onChange={(cta) => set({ cta })} />
                </div>
              </Card>
              <Card title="3. Look">
                <p className="mb-2 font-semibold">Colour</p>
                <div className="flex flex-wrap gap-2">
                  {themes.map((th) => (
                    <button key={th.key} type="button" aria-pressed={ad.theme === th.key} onClick={() => set({ theme: th.key })} className={cn("min-h-11 rounded-[12px] px-4 font-semibold ring-offset-2", th.box, ad.theme === th.key && "ring-2 ring-[#2440f0]")}>
                      {th.label}
                    </button>
                  ))}
                </div>
                <p className="mb-2 mt-5 font-semibold">Picture</p>
                <ImagePick value={ad.image} onUpload={(f) => upload(f, "image")} onClear={() => set({ image: "" })} onPickProduct={() => setPicker((v) => !v)} hint="A product photo with a plain or see-through background looks best." />
                <AnimatePresence>
                  {picker && (
                    <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 grid max-h-64 grid-cols-4 gap-2 overflow-y-auto sm:grid-cols-6">
                      {data.products
                        .filter((p) => p.images[0])
                        .map((p) => (
                          <li key={p.slug}>
                            <button
                              type="button"
                              onClick={() => {
                                set({ image: p.images[0] });
                                setPicker(false);
                              }}
                              title={`${p.brand} ${p.name.en}`}
                              className="aspect-square w-full rounded-[10px] bg-[#eef0f4] p-1.5 ring-1 ring-[#e3e6ee] hover:ring-2 hover:ring-[#2440f0]"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={asset(p.images[0])} alt={`${p.brand} ${p.name.en}`} className="size-full object-contain" />
                            </button>
                          </li>
                        ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </Card>
            </>
          ) : (
            <Card title="2. Banner images">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <p className="mb-2 font-semibold">For computers</p>
                  <ImagePick value={ad.image} wide onUpload={(f) => upload(f, "image")} onClear={() => set({ image: "" })} hint="Best size: 1600 × 500 pixels." />
                </div>
                <div>
                  <p className="mb-2 font-semibold">For phones (optional)</p>
                  <ImagePick value={ad.mobileImage} onUpload={(f) => upload(f, "mobileImage")} onClear={() => set({ mobileImage: "" })} hint="Best size: 1080 × 1080. Without it, phones show the computer image." />
                </div>
              </div>
              <div className="mt-5">
                <BiField label="Description for screen readers" value={ad.title} onChange={(title) => set({ title })} help="Describe what the banner says, e.g. “20% off all printers this week”." />
              </div>
            </Card>
          )}

          <Card title={ad.style === "designed" ? "4. Where and when" : "3. Where and when"}>
            <div className="grid gap-4">
              <fieldset>
                <legend className="mb-2 font-semibold">Show it on</legend>
                <div className="grid gap-2 md:grid-cols-3">
                  {placements.map((pl) => (
                    <button key={pl.key} type="button" aria-pressed={ad.placement === pl.key} onClick={() => set({ placement: pl.key })} className={cn("flex items-center gap-3 rounded-[14px] border-2 bg-white p-3 text-left", ad.placement === pl.key ? "border-[#2440f0] bg-[#f6f7ff]" : "border-[#e3e6ee] hover:border-[#2440f0]")}>
                      <PlacementMap placement={pl.key} className="w-11" />
                      <span className="text-[0.92rem] font-semibold leading-tight">{pl.label}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <Field label="When tapped, go to" value={ad.link} onChange={(link) => set({ link })} placeholder="/gaming" help="A page on your website like /laptops, or a full web address. Leave empty for no link." />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Start showing (optional)" type="date" value={ad.starts} onChange={(starts) => set({ starts })} />
                <Field label="Stop showing (optional)" type="date" value={ad.ends} onChange={(ends) => set({ ends })} help="It switches itself off after this day." />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-[14px] bg-white p-4 ring-1 ring-[#e3e6ee]">
                <span>
                  <span className="block font-semibold">Banner is on</span>
                  <span className="block text-sm text-[#5b6480]">Switch off to keep it saved without showing it.</span>
                </span>
                <Switch checked={ad.active} onChange={(active) => set({ active })} label="Banner is on" />
              </div>
            </div>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
}

function TypeChoice({ active, onClick, icon: Icon, title, text }: { active: boolean; onClick: () => void; icon: React.ComponentType<{ className?: string }>; title: string; text: string }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn("flex items-start gap-3 rounded-[16px] border-2 p-4 text-left transition-colors", active ? "border-[#2440f0] bg-[#f6f7ff]" : "border-[#e3e6ee] bg-white hover:border-[#2440f0]")}>
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-[12px]", active ? "bg-[#2440f0] text-white" : "bg-[#eef1ff] text-[#2440f0]")}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-[#5b6480]">{text}</span>
      </span>
    </button>
  );
}

function ImagePick({ value, onUpload, onClear, onPickProduct, hint, wide }: { value: string; onUpload: (f?: File) => void; onClear: () => void; onPickProduct?: () => void; hint: string; wide?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  return (
    <div
      onDragOver={(e) => (e.preventDefault(), setDrag(true))}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        onUpload(e.dataTransfer.files[0]);
      }}
      className={cn("flex flex-col gap-3 rounded-[16px] border-2 border-dashed p-4 transition-colors", drag ? "border-[#2440f0] bg-[#eef1ff]" : "border-[#d5d9e3] bg-white")}
    >
      <div className={cn("grid place-items-center overflow-hidden rounded-[12px] bg-[#eef0f4]", wide ? "aspect-[16/5]" : "aspect-[16/9]")}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={asset(value)} alt="" className="size-full object-contain p-2" />
        ) : (
          <ImagePlus className="size-8 text-[#9aa1b5]" aria-hidden />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => ref.current?.click()}>
          <Upload className="size-4" aria-hidden /> Upload
        </Btn>
        {onPickProduct && (
          <Btn tone="plain" onClick={onPickProduct}>
            Use a product photo
          </Btn>
        )}
        {value && (
          <Btn tone="ghost" onClick={onClear}>
            Remove
          </Btn>
        )}
      </div>
      <p className="text-sm text-[#5b6480]">{hint} You can also drag a picture here.</p>
      <input ref={ref} type="file" accept="image/*" className="sr-only" onChange={(e) => onUpload(e.target.files?.[0])} />
    </div>
  );
}
