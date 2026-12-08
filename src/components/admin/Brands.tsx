"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, ImagePlus, Plus, Trash2, Wand2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { brandLink } from "@/data/brands";
import type { Brand, BrandsSection } from "@/lib/admin/storage";
import { useAdmin } from "./useAdmin";
import { cutoutImage, shrinkImage } from "./images";
import { BiField, Btn, Card, Confirm, Field, PageHeader, Pill, Switch, Toggle, useToast } from "./ui";
import { asset } from "@/lib/asset";

export function BrandsAdmin() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const [draft, setDraft] = useState<BrandsSection>(data.brandsSection);
  const [openId, setOpenId] = useState<string | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(data.brandsSection);
  const shown = data.brands.filter((b) => b.visible).length;

  const add = () => {
    const id = `b-${Date.now().toString(36)}`;
    save((d) => ({ ...d, brands: [...d.brands, { id, name: "New brand", logo: "", link: "", visible: false }] }), "Added a new brand");
    setOpenId(id);
    toast("New brand added at the end. Type its name, then switch it on.");
  };

  return (
    <>
      <PageHeader
        title="Brands"
        intro="The brands you sell, shown as a logo wall on the homepage. Customers tap a brand to see its products."
        action={
          <Btn onClick={add}>
            <Plus className="size-4" aria-hidden /> Add a brand
          </Btn>
        }
      />

      <Card title="Brands section" hint="The heading and short text above the logos. Switch it off to hide the whole section.">
        <div className="grid gap-4">
          <Toggle checked={draft.enabled} onChange={(enabled) => setDraft({ ...draft, enabled })} label="Show the brands section on the homepage" />
          <BiField label="Heading" value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
          <BiField label="Short text (optional)" value={draft.text} onChange={(text) => setDraft({ ...draft, text })} />
          <div className="flex flex-wrap gap-2">
            <Btn
              disabled={!dirty}
              onClick={() => {
                save((d) => ({ ...d, brandsSection: draft }), draft.enabled ? "Updated the brands section" : "Turned off the brands section");
                toast(draft.enabled ? "Brands section saved" : "Brands section is now hidden");
              }}
            >
              {dirty ? "Save section" : "Saved"}
            </Btn>
            <a href={asset("/en#brands-title")} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] px-3 font-semibold text-[#2440f0] hover:bg-[#eef1ff]">
              <ExternalLink className="size-4" aria-hidden /> See it on the website
            </a>
          </div>
        </div>
      </Card>

      <div className="mt-6">
        <Card title={`Your brands (${shown} showing)`} hint="Add a logo for a polished look, or leave it empty and the name is shown in clean bold letters. Use the arrows to change the order.">
          {data.brands.length === 0 ? (
            <div className="rounded-[16px] border-2 border-dashed border-[#d5d9e3] p-8 text-center">
              <p className="font-display text-lg font-semibold">No brands yet</p>
              <p className="mt-1 text-[#5b6480]">Add the brands you sell and they appear on the homepage.</p>
              <Btn className="mt-4" onClick={add}>
                <Plus className="size-4" aria-hidden /> Add a brand
              </Btn>
            </div>
          ) : (
            <ol className="grid gap-3">
              {data.brands.map((b, i) => (
                <BrandRow key={b.id} brand={b} index={i} total={data.brands.length} open={openId === b.id} onToggle={() => setOpenId(openId === b.id ? null : b.id)} />
              ))}
            </ol>
          )}
        </Card>
      </div>
    </>
  );
}

function BrandRow({ brand, index, total, open, onToggle }: { brand: Brand; index: number; total: number; open: boolean; onToggle: () => void }) {
  const { data, save } = useAdmin();
  const toast = useToast();
  const [draft, setDraft] = useState(brand);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const dirty = JSON.stringify({ ...draft, visible: brand.visible }) !== JSON.stringify(brand);

  const update = (b: Brand, log: string) => save((d) => ({ ...d, brands: d.brands.map((x) => (x.id === b.id ? b : x)) }), log);

  const move = (dir: -1 | 1) =>
    save((d) => {
      const list = [...d.brands];
      const [item] = list.splice(index, 1);
      list.splice(index + dir, 0, item);
      return { ...d, brands: list };
    }, `Moved ${brand.name} ${dir < 0 ? "up" : "down"}`);

  const pickLogo = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      setDraft((d) => ({ ...d, logo: "" }));
      const src = await shrinkImage(f, 600, 0.9);
      setDraft((d) => ({ ...d, logo: src }));
    } catch {
      toast("That file is not a picture. Try a PNG, JPG or WebP logo.", { tone: "warn" });
    } finally {
      setBusy(false);
    }
  };

  const clearBackground = async () => {
    if (!draft.logo) return;
    setBusy(true);
    const r = await cutoutImage(draft.logo, 30);
    setBusy(false);
    if (r.removed) {
      setDraft((d) => ({ ...d, logo: r.src }));
      toast("Background removed");
    } else toast("The background is too busy to remove. The logo is kept as it is.", { tone: "warn" });
  };

  const saveDraft = () => {
    const name = draft.name.trim();
    if (!name) return toast("Please type the brand name.", { tone: "warn" });
    const ok = update({ ...draft, name, visible: brand.visible }, `Edited the ${name} brand`);
    if (ok === false) return toast("The browser is out of space for pictures. Use a smaller logo.", { tone: "warn" });
    toast("Brand saved");
    onToggle();
  };

  const remove = () => {
    const before = data;
    save((d) => ({ ...d, brands: d.brands.filter((x) => x.id !== brand.id) }), `Removed the ${brand.name} brand`);
    toast(`${brand.name} removed`, { undo: () => save(() => before, `Restored the ${brand.name} brand`) });
  };

  return (
    <li className="overflow-hidden rounded-[16px] ring-1 ring-[#e3e6ee]">
      <div className="flex items-center gap-3 p-3 md:p-4">
        <span className="grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-white px-2 ring-1 ring-[#e3e6ee]">
          {brand.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset(brand.logo)} alt="" className="max-h-10 max-w-full object-contain" />
          ) : (
            <span className="truncate font-display text-sm font-extrabold uppercase tracking-wide text-[#0e1430]">{brand.name}</span>
          )}
        </span>
        <button type="button" onClick={onToggle} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <span className={cn("block truncate font-display font-semibold", !brand.visible && "text-[#8a91a6]")}>{brand.name}</span>
          <span className="mt-0.5 flex items-center gap-2 text-sm text-[#5b6480]">
            {brand.visible ? <Pill tone="green">On website</Pill> : <Pill tone="grey">Hidden</Pill>}
            <span className="max-sm:hidden">{brand.logo ? "Logo added" : "Name only"}</span>
          </span>
        </button>
        <div className="flex items-center gap-1">
          <button type="button" disabled={index === 0} onClick={() => move(-1)} aria-label={`Move ${brand.name} up`} className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8] disabled:opacity-30 max-sm:hidden">
            <ArrowUp className="size-5" aria-hidden />
          </button>
          <button type="button" disabled={index === total - 1} onClick={() => move(1)} aria-label={`Move ${brand.name} down`} className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8] disabled:opacity-30 max-sm:hidden">
            <ArrowDown className="size-5" aria-hidden />
          </button>
          <Switch checked={brand.visible} label={`Show ${brand.name}`} onChange={(visible) => update({ ...brand, visible }, `${visible ? "Showed" : "Hid"} the ${brand.name} brand`)} />
          <button type="button" onClick={onToggle} aria-label={open ? "Close" : `Edit ${brand.name}`} className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8]">
            <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="grid gap-5 border-t border-[#eef0f4] bg-[#fafbfc] p-4 md:grid-cols-[1fr_16rem] md:p-5">
              <div className="grid content-start gap-4">
                <Field label="Brand name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
                <Field
                  label="Opens when tapped"
                  value={draft.link}
                  onChange={(link) => setDraft({ ...draft, link })}
                  placeholder={brandLink(draft.name || "Brand")}
                  help="Leave as it is to show this brand's products. You can also paste the brand's own website."
                />
                {draft.link !== brandLink(draft.name.trim()) && draft.name.trim() && (
                  <button type="button" onClick={() => setDraft({ ...draft, link: brandLink(draft.name.trim()) })} className="justify-self-start text-sm font-semibold text-[#2440f0] hover:underline">
                    Link to this brand&apos;s products
                  </button>
                )}
              </div>

              <div>
                <p className="mb-1.5 font-semibold">Logo (optional)</p>
                <div className="grid h-32 place-items-center rounded-[14px] bg-white p-3 ring-1 ring-[#e3e6ee] [background-image:repeating-conic-gradient(#f1f3f7_0_25%,#fff_0_50%)] [background-size:16px_16px]">
                  {busy ? (
                    <span className="text-sm text-[#5b6480]">Working…</span>
                  ) : draft.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset(draft.logo)} alt="" className="max-h-24 max-w-full object-contain" />
                  ) : (
                    <span className="font-display text-xl font-extrabold uppercase tracking-wide text-[#0e1430]">{draft.name || "Brand"}</span>
                  )}
                </div>
                <input ref={file} type="file" accept="image/*" className="sr-only" onChange={(e) => (pickLogo(e.target.files?.[0]), (e.target.value = ""))} />
                <div className="mt-2 flex flex-wrap gap-2">
                  <Btn tone="plain" onClick={() => file.current?.click()}>
                    <ImagePlus className="size-4" aria-hidden /> {draft.logo ? "Change logo" : "Upload logo"}
                  </Btn>
                  {draft.logo && (
                    <>
                      <Btn tone="ghost" onClick={clearBackground} title="Make a plain background transparent">
                        <Wand2 className="size-4" aria-hidden /> Clear background
                      </Btn>
                      <Btn tone="ghost" onClick={() => setDraft({ ...draft, logo: "" })}>
                        Remove
                      </Btn>
                    </>
                  )}
                </div>
                <p className="mt-2 text-sm text-[#5b6480]">A PNG with a clear background looks best.</p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-[#eef0f4] pt-4 md:col-span-2">
                <Btn onClick={saveDraft} disabled={!dirty || busy}>
                  {dirty ? "Save brand" : "Saved"}
                </Btn>
                <Btn tone="plain" onClick={() => (setDraft(brand), onToggle())}>
                  Cancel
                </Btn>
                <Btn tone="danger" className="ml-auto" onClick={() => setAsking(true)}>
                  <Trash2 className="size-4" aria-hidden /> Remove brand
                </Btn>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Confirm
        open={asking}
        title={`Remove ${brand.name}?`}
        text="It disappears from the homepage. Your products from this brand are not affected."
        confirmLabel="Remove"
        onConfirm={() => (setAsking(false), remove())}
        onClose={() => setAsking(false)}
      />
    </li>
  );
}
