"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Megaphone } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Announcement, AdminSlide } from "@/lib/admin/storage";
import { useAdmin } from "./useAdmin";
import { BiField, Btn, Card, Field, PageHeader, Switch, Toggle, useToast } from "./ui";

const tones: { key: Announcement["tone"]; label: string; cls: string }[] = [
  { key: "yellow", label: "Yellow", cls: "bg-[#ffd31a] text-[#0e1430]" },
  { key: "blue", label: "Blue", cls: "bg-[#2440f0] text-white" },
  { key: "green", label: "Green", cls: "bg-[#1fa463] text-white" },
];

export function HomepageAdmin() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const a = data.announcement;
  const [draft, setDraft] = useState(a);
  const dirty = JSON.stringify(draft) !== JSON.stringify(a);
  const tone = tones.find((t) => t.key === draft.tone) ?? tones[0];

  const publish = () => {
    save((d) => ({ ...d, announcement: draft }), draft.enabled ? "Updated the offer banner" : "Turned off the offer banner");
    toast(draft.enabled ? "Offer banner is live on the website" : "Offer banner saved (switched off)");
  };

  return (
    <>
      <PageHeader title="Homepage & offers" intro="Post an offer that shows on every page, and change the big slides at the top of the homepage." />

      <Card title="Offer banner" hint="A short message that floats at the bottom of every page, like a sale or holiday hours. Customers can close it.">
        <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
          <div className="grid gap-4">
            <Toggle checked={draft.enabled} onChange={(enabled) => setDraft({ ...draft, enabled })} label="Show the banner on the website" />
            <BiField label="Message" value={draft.text} onChange={(text) => setDraft({ ...draft, text })} help="Keep it short: one sentence." />
            <div>
              <p className="mb-1.5 font-semibold">Colour</p>
              <div className="flex gap-2">
                {tones.map((t) => (
                  <button key={t.key} type="button" aria-pressed={draft.tone === t.key} onClick={() => setDraft({ ...draft, tone: t.key })} className={cn("min-h-11 rounded-[12px] px-4 font-semibold ring-offset-2", t.cls, draft.tone === t.key && "ring-2 ring-[#0e1430]")}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <Field label="Link (optional)" value={draft.link} onChange={(link) => setDraft({ ...draft, link })} placeholder="/laptops" help="Where customers go when they tap the banner. For example /laptops or /gaming." />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#5b6480]">Preview</p>
            <div className="relative grid h-56 place-items-end overflow-hidden rounded-[16px] bg-[#0b1028] p-4">
              <div className="absolute inset-x-4 top-4 h-3 rounded-full bg-white/10" />
              <div className="absolute inset-x-4 top-10 h-16 rounded-[10px] bg-white/5" />
              <AnimatePresence>
                {draft.enabled && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className={cn("relative flex w-full items-center gap-2 rounded-[14px] px-3.5 py-3 text-sm font-semibold shadow-lg", tone.cls)}>
                    <Megaphone className="size-4 shrink-0" aria-hidden />
                    <span className="line-clamp-2">{draft.text.en || "Your message"}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              {!draft.enabled && <p className="relative w-full text-center text-sm text-white/60">Banner is switched off</p>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn onClick={publish} disabled={!dirty}>
                {dirty ? "Save banner" : "Saved"}
              </Btn>
              <a href="/en" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-[12px] px-3 font-semibold text-[#2440f0] hover:bg-[#eef1ff]">
                <ExternalLink className="size-4" aria-hidden /> See it on the website
              </a>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-6">
        <Card title="Homepage slides" hint="The big rotating slides at the top of the homepage. Change the words, switch slides off, or move them up and down.">
          <ol className="grid gap-3">
            {data.slides.map((s, i) => (
              <SlideRow key={s.id} slide={s} index={i} total={data.slides.length} />
            ))}
          </ol>
          <p className="mt-4 text-sm text-[#5b6480]">The slide pictures stay as they are. Changing slide pictures comes with the full version.</p>
        </Card>
      </div>
    </>
  );
}

function SlideRow({ slide, index, total }: { slide: AdminSlide; index: number; total: number }) {
  const { save } = useAdmin();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(slide);

  const move = (dir: -1 | 1) =>
    save((d) => {
      const list = [...d.slides];
      const [item] = list.splice(index, 1);
      list.splice(index + dir, 0, item);
      return { ...d, slides: list };
    }, `Moved slide “${slide.title.en}” ${dir < 0 ? "up" : "down"}`);

  return (
    <li className="overflow-hidden rounded-[16px] ring-1 ring-[#e3e6ee]">
      <div className="flex items-center gap-3 p-3 md:p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eef1ff] font-display font-bold text-[#2440f0]">{index + 1}</span>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <span className="block text-sm text-[#5b6480]">{slide.eyebrow.en}</span>
          <span className={cn("block truncate font-display font-semibold", !slide.visible && "text-[#8a91a6] line-through")}>{slide.title.en}</span>
        </button>
        <div className="flex items-center gap-1">
          <button type="button" disabled={index === 0} onClick={() => move(-1)} aria-label="Move up" className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8] disabled:opacity-30">
            <ArrowUp className="size-5" aria-hidden />
          </button>
          <button type="button" disabled={index === total - 1} onClick={() => move(1)} aria-label="Move down" className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8] disabled:opacity-30">
            <ArrowDown className="size-5" aria-hidden />
          </button>
          <Switch checked={slide.visible} label={`Show slide ${index + 1}`} onChange={(visible) => save((d) => ({ ...d, slides: d.slides.map((x) => (x.id === slide.id ? { ...x, visible } : x)) }), `${visible ? "Showed" : "Hid"} slide “${slide.title.en}”`)} />
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close" : "Edit words"} className="grid size-10 place-items-center rounded-[10px] hover:bg-[#f3f4f8]">
            <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="grid gap-4 border-t border-[#eef0f4] bg-[#fafbfc] p-4">
              <BiField label="Small heading" value={draft.eyebrow} onChange={(eyebrow) => setDraft({ ...draft, eyebrow })} />
              <BiField label="Big title" value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
              <BiField label="Text" multiline value={draft.text} onChange={(text) => setDraft({ ...draft, text })} />
              <BiField label="Button words" value={draft.cta} onChange={(cta) => setDraft({ ...draft, cta })} />
              <Field label="Button goes to" value={draft.link} onChange={(link) => setDraft({ ...draft, link })} help="A page on the website, like /gaming" />
              <div className="flex gap-2">
                <Btn
                  onClick={() => {
                    save((d) => ({ ...d, slides: d.slides.map((x) => (x.id === slide.id ? { ...draft, visible: x.visible } : x)) }), `Edited slide “${draft.title.en}”`);
                    toast("Slide saved");
                    setOpen(false);
                  }}
                >
                  Save slide
                </Btn>
                <Btn tone="plain" onClick={() => (setDraft(slide), setOpen(false))}>
                  Cancel
                </Btn>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
