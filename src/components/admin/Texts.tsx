"use client";

import { useMemo, useState } from "react";
import { ExternalLink, RotateCcw, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Bi } from "@/lib/admin/storage";
import { originalTextRows } from "@/lib/content/apply";
import { sectionName, type TextRow } from "@/lib/content/texts";
import { useAdmin } from "./useAdmin";
import { Btn, Card, PageHeader, useToast } from "./ui";

/** Where each part of the wording can be seen on the website. */
const previewPath: Record<string, string> = {
  home: "/en",
  nav: "/en",
  footer: "/en",
  about: "/en/about",
  contact: "/en/contact",
  servicesPage: "/en/services",
  services: "/en/services",
  faqs: "/en/services",
  categories: "/en/laptops",
  listing: "/en/products",
  product: "/en/products",
  specs: "/en/products",
  builder: "/en/assemble-your-pc",
  exportMarkets: "/en/about",
};

const MAX_RESULTS = 80;

const same = (a: Bi, b: Bi) => a.en === b.en && a.ar === b.ar;

/**
 * Every heading, paragraph, button and message on the public website, in
 * English and Arabic. Only the texts that differ from the original are saved.
 */
export function TextsAdmin() {
  const { data, save } = useAdmin();
  const toast = useToast();
  const rows = useMemo(() => originalTextRows(), []);
  const sections = useMemo(() => Array.from(new Set(rows.map((r) => r.section))), [rows]);
  const [section, setSection] = useState(sections[0] ?? "home");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Record<string, Bi>>(() => ({ ...(data.texts ?? {}) }));

  const saved = data.texts ?? {};
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const changedIn = (s: string) => rows.filter((r) => r.section === s && draft[r.key]).length;

  const q = query.trim().toLowerCase();
  const shown = q
    ? rows
        .filter((r) => {
          const v = draft[r.key] ?? r;
          return [r.label, sectionName(r.section), r.en, r.ar, v.en, v.ar].some((t) => t.toLowerCase().includes(q));
        })
        .slice(0, MAX_RESULTS)
    : rows.filter((r) => r.section === section);

  const change = (row: TextRow, v: Bi) =>
    setDraft((d) => {
      const next = { ...d };
      if (same(v, row)) delete next[row.key];
      else next[row.key] = v;
      return next;
    });

  const commit = () => {
    const n = Object.keys(draft).length;
    if (save((d) => ({ ...d, texts: draft }), `Updated the website text (${n} changed text${n === 1 ? "" : "s"})`)) toast("Website text saved. It shows on the website now.");
  };

  return (
    <>
      <PageHeader
        title="Website text"
        intro="Change any heading, paragraph, button or message on the website, in English and Arabic. Search for the words you see on the website to find them quickly."
        action={
          <Btn size="lg" disabled={!dirty} onClick={commit}>
            {dirty ? "Save changes" : "Saved"}
          </Btn>
        }
      />

      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#8a91a6]" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the website’s words, e.g. “Visit the store”"
          aria-label="Search the website text"
          className="h-14 w-full rounded-[14px] bg-white pl-12 pr-4 text-[1.02rem] shadow-[0_1px_2px_rgb(14_20_48/0.06)] outline-none ring-1 ring-[#d5d9e3] focus:ring-2 focus:ring-[#2440f0]"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        {!q && (
          <nav aria-label="Parts of the website" className="lg:sticky lg:top-4 lg:self-start">
            <ul className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:grid lg:gap-1 lg:overflow-visible">
              {sections.map((s) => {
                const n = changedIn(s);
                return (
                  <li key={s} className="shrink-0">
                    <button
                      type="button"
                      aria-current={s === section ? "page" : undefined}
                      onClick={() => setSection(s)}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between gap-3 whitespace-nowrap rounded-[12px] px-4 text-left font-semibold transition-colors",
                        s === section ? "bg-[#0e1430] text-white" : "bg-white text-[#2a3150] ring-1 ring-[#e3e6ee] hover:bg-[#eef1ff] lg:bg-transparent lg:ring-0",
                      )}
                    >
                      <span>{sectionName(s)}</span>
                      {n > 0 && <span className={cn("rounded-full px-2 text-xs", s === section ? "bg-white/20" : "bg-[#eef1ff] text-[#2440f0]")}>{n} changed</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className={cn("grid content-start gap-3", q && "lg:col-span-2")}>
          {q ? (
            <p className="text-[#4b5470]">
              {shown.length === 0 ? "No text matches that search." : `${shown.length === MAX_RESULTS ? `First ${MAX_RESULTS}` : shown.length} matching text${shown.length === 1 ? "" : "s"}.`}
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold">{sectionName(section)}</h2>
              {previewPath[section] && (
                <a href={previewPath[section]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-[#2440f0] hover:underline">
                  See it on the website <ExternalLink className="size-4" aria-hidden />
                </a>
              )}
            </div>
          )}
          {shown.map((row) => (
            <TextItem key={row.key} row={row} value={draft[row.key] ?? row} changed={Boolean(draft[row.key])} showSection={Boolean(q)} onChange={(v) => change(row, v)} />
          ))}
        </div>
      </div>

      {dirty && (
        <div className="sticky bottom-4 z-10 mt-6 flex justify-end">
          <Btn size="lg" onClick={commit} className="shadow-[0_12px_30px_-10px_#2440f0]">
            Save changes
          </Btn>
        </div>
      )}
    </>
  );
}

function TextItem({ row, value, changed, showSection, onChange }: { row: TextRow; value: Bi; changed: boolean; showSection: boolean; onChange: (v: Bi) => void }) {
  const placeholders = row.en.match(/\{[a-z]+\}/gi);
  const input =
    "w-full rounded-[12px] bg-white px-3.5 py-2.5 text-[1rem] leading-relaxed outline-none ring-1 ring-[#d5d9e3] focus:ring-2 focus:ring-[#2440f0]";
  return (
    <Card className={cn("p-4 md:p-5", changed && "ring-2 ring-[#2440f0]/40")}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-[#0e1430]">
          {showSection && <span className="text-[#5b6480]">{sectionName(row.section)} › </span>}
          {row.label}
        </p>
        {changed && (
          <button type="button" onClick={() => onChange({ en: row.en, ar: row.ar })} className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-semibold text-[#5b6480] hover:bg-[#f3f4f8] hover:text-[#0e1430]">
            <RotateCcw className="size-4" aria-hidden /> Original
          </button>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {(["en", "ar"] as const).map((lang) =>
          row.long ? (
            <textarea
              key={lang}
              aria-label={`${row.label} in ${lang === "en" ? "English" : "Arabic"}`}
              dir={lang === "ar" ? "rtl" : "ltr"}
              rows={Math.min(8, Math.max(3, Math.ceil(row.en.length / 70)))}
              value={value[lang]}
              onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
              className={cn(input, "resize-y", lang === "ar" && "font-arabic")}
            />
          ) : (
            <input
              key={lang}
              aria-label={`${row.label} in ${lang === "en" ? "English" : "Arabic"}`}
              dir={lang === "ar" ? "rtl" : "ltr"}
              value={value[lang]}
              onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
              className={cn(input, "h-12", lang === "ar" && "font-arabic")}
            />
          ),
        )}
      </div>
      {placeholders && <p className="mt-2 text-sm text-[#8a5a00]">Keep {placeholders.join(" and ")} exactly as written: the website fills it in.</p>}
      {changed && !value.en.trim() && <p className="mt-2 text-sm text-[#8a5a00]">Left empty, the original English text is shown.</p>}
    </Card>
  );
}
