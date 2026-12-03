"use client";

import Image from "next/image";
import { useId, useMemo, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { whatsappLink } from "@/config/site";
import { builderGroups, defaultBuild } from "@/data/pcBuilder";
import { renderSrc } from "@/data/catalog";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";

/**
 * Pick parts group by group; the summary writes a WhatsApp message the
 * store can quote from. Nothing is priced on the site.
 */
export function PcBuilder() {
  const { locale, dict } = useLocale();
  const b = dict.builder;
  const [build, setBuild] = useState<Record<string, string[]>>(defaultBuild);
  const [notes, setNotes] = useState("");
  const notesId = useId();

  const choose = (key: string, id: string, multi?: boolean) =>
    setBuild((prev) => {
      const cur = prev[key] ?? [];
      if (!multi) return { ...prev, [key]: [id] };
      return { ...prev, [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
    });

  const lines = useMemo(
    () =>
      builderGroups.map((g) => {
        const picked = g.options.filter((o) => build[g.key]?.includes(o.id)).map((o) => o.label[locale]);
        return { key: g.key, title: b[g.key], value: picked.length ? picked.join(", ") : b.none };
      }),
    [build, locale, b],
  );

  const message = [
    b.greeting,
    "",
    ...lines.map((l) => `• ${l.title}: ${l.value}`),
    ...(notes.trim() ? ["", notes.trim()] : []),
    "",
    b.closing,
  ].join("\n");

  const white = build.case?.includes("white-rgb");

  return (
    <div className="shell grid gap-10 pb-24 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
      <form
        id="pc-builder"
        className="grid gap-10"
        onSubmit={(e) => {
          e.preventDefault();
          window.open(whatsappLink(message, "pc"), "_blank", "noopener,noreferrer");
        }}
      >
        {builderGroups.map((g, gi) => (
          <fieldset key={g.key} className="grid gap-4">
            <legend className="mb-4 flex items-baseline gap-3">
              <span className="tabular text-sm text-steel">{String(gi + 1).padStart(2, "0")}</span>
              <span className="display text-[clamp(1.3rem,2.2vw,1.8rem)]">{b[g.key]}</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {g.options.map((o) => {
                const on = build[g.key]?.includes(o.id) ?? false;
                return (
                  <label
                    key={o.id}
                    className={cn(
                      "relative flex min-h-16 cursor-pointer items-center gap-3 rounded-[8px] border-2 px-4 py-3 transition-colors",
                      "has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt",
                      on ? "border-cobalt bg-cobalt text-white" : "border-transparent bg-plinth hover:border-mist",
                    )}
                  >
                    <input
                      type={g.multi ? "checkbox" : "radio"}
                      name={g.key}
                      value={o.id}
                      checked={on}
                      onChange={() => choose(g.key, o.id, g.multi)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-5 shrink-0 place-items-center border-2",
                        g.multi ? "rounded-[4px]" : "rounded-full",
                        on ? "border-signal bg-signal text-ink" : "border-ink/30",
                      )}
                    >
                      {on && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="grid">
                      <span className="font-semibold leading-snug">{o.label[locale]}</span>
                      {o.detail && <span className={cn("text-sm", on ? "text-white/75" : "text-steel")}>{o.detail[locale]}</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="grid gap-3">
          <label htmlFor={notesId} className="display text-[clamp(1.3rem,2.2vw,1.8rem)]">
            {b.notes}
          </label>
          <textarea
            id={notesId}
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={b.notesPlaceholder}
            className="rounded-[8px] bg-plinth p-4 outline-none placeholder:text-steel focus-visible:outline-3 focus-visible:outline-cobalt"
          />
        </div>
      </form>

      <aside aria-labelledby="build-summary" className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
        <div className="overflow-hidden rounded-[10px] bg-night text-enamel">
          <div className="relative aspect-[4/3] bg-[radial-gradient(circle_at_50%_60%,rgb(36_64_240/0.55),transparent_70%)]">
            <Image
              src={renderSrc("best-point-custom-gaming-pc")}
              alt=""
              fill
              unoptimized
              sizes="24rem"
              className={cn("object-contain p-4 transition-[filter] duration-500", white && "invert-[0.9] hue-rotate-180")}
            />
          </div>
          <div className="grid gap-5 p-6">
            <h2 id="build-summary" className="display text-[1.6rem]">
              {b.summary}
            </h2>
            <dl className="grid gap-2 text-sm" aria-live="polite">
              {lines.map((l) => (
                <div key={l.key} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-enamel/10 pb-2">
                  <dt className="text-enamel/55">{l.title}</dt>
                  <dd className="font-medium">{l.value}</dd>
                </div>
              ))}
            </dl>
            <button type="submit" form="pc-builder" className="btn btn-signal w-full">
              <WhatsAppIcon className="size-5" />
              {b.send}
            </button>
            <button
              type="button"
              onClick={() => {
                setBuild(defaultBuild);
                setNotes("");
              }}
              className="flex w-fit items-center gap-2 text-sm text-enamel/70 hover:text-enamel"
            >
              <RotateCcw className="size-4" aria-hidden />
              {b.reset}
            </button>
            <p className="text-xs text-enamel/50">{b.note}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
