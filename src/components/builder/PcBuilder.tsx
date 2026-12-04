"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { AlertTriangle, Check, CheckCircle2, ClipboardCopy, Plus, RotateCcw, ShoppingBag, Sparkles, Wand2, Zap } from "lucide-react";
import { whatsappLink } from "@/config/site";
import {
  categories,
  defaultBuild,
  getCategory,
  normalize,
  performance,
  pick,
  powerEstimate,
  presets,
  tierOf,
  type Build,
  type CategoryKey,
  type GroupKey,
  type Notice,
  type PartOption,
} from "@/data/pcBuilder";
import { BuildPreview, type PreviewLook } from "./BuildPreview";
import { useLocale } from "@/components/layout/LocaleProvider";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { cn } from "@/lib/cn";
import { useCart } from "@/components/cart/CartProvider";
import { renderSrc } from "@/data/catalog";

const groups: GroupKey[] = ["hardware", "personal", "software", "accessories", "details"];
const spinFor = (watts = 0) => (watts >= 500 ? 0.9 : watts >= 350 ? 1.3 : watts >= 280 ? 1.7 : watts >= 200 ? 2.2 : watts > 0 ? 3 : 5);

/**
 * Assemble your PC. Parts are grouped like a workshop order sheet; every
 * change is checked (platform, power, cooling, Wi-Fi) and the summary writes
 * a WhatsApp message to the PC team. Nothing is priced on the site.
 */
export function PcBuilder() {
  const { locale, dict } = useLocale();
  const b = dict.builder;
  const [{ build, notices }, setState] = useState(() => normalize(defaultBuild));
  const [preset, setPreset] = useState<string | null>("pro");
  const [filters, setFilters] = useState<Partial<Record<CategoryKey, string>>>({});
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState<CategoryKey>("cpu");
  const notesId = useId();
  const { add } = useCart();
  const [addedBuild, setAddedBuild] = useState(false);

  const addBuild = (from: HTMLElement) => {
    const main: CategoryKey[] = ["cpu", "gpu", "ram", "storage", "board", "cooler", "psu", "case", "lighting", "os", "monitor", "peripherals", "headset"];
    add(
      {
        key: `b:${main.map((k) => build[k]?.[0]).join("|")}`,
        kind: "build",
        name: dict.cart.build,
        details: main.filter((k) => !(build[k]?.[0] === "none")).map((k) => `${b.cats[k].title}: ${chosen(k)}`),
        image: renderSrc("best-point-custom-gaming-pc"),
        line: "pc",
      },
      from,
    );
    setAddedBuild(true);
    window.setTimeout(() => setAddedBuild(false), 1600);
  };

  const apply = (next: Build, changed?: CategoryKey) => setState(normalize(next, changed));

  const choose = (key: CategoryKey, id: string, multi?: boolean) => {
    const cur = build[key] ?? [];
    const value = multi ? (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) : [id];
    setPreset(null);
    apply({ ...build, [key]: value }, key);
  };

  const fix = (n: Notice) => n.fix && choose(n.fix.key, n.fix.id, getCategory(n.fix.key).multi);

  // Highlight the part group in view in the side menu.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id.replace("part-", "") as CategoryKey);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    categories.forEach((c) => {
      const el = document.getElementById(`part-${c.key}`);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const power = powerEstimate(build);
  const perf = performance(build);
  const cpu = pick(build, "cpu");

  const look: PreviewLook = {
    white: pick(build, "case")?.color === "white",
    glow: pick(build, "lighting")?.glow ?? [],
    monitor: build.monitor[0] !== "none",
    keyboard: build.peripherals[0] !== "none",
    headset: build.headset[0] !== "none",
    windows: build.os[0] !== "none",
    wifi: Boolean(pick(build, "board")?.wifi || build.addons.includes("wifi-card")),
    spin: spinFor(pick(build, "gpu")?.watts),
  };

  const chosen = (key: CategoryKey) => {
    const cat = getCategory(key);
    const names = cat.options.filter((o) => build[key]?.includes(o.id)).map((o) => o.name[locale]);
    return names.length ? names.join(", ") : b.none;
  };

  const message = useMemo(() => {
    const lines: string[] = [b.greeting];
    for (const g of groups) {
      const cats = categories.filter((c) => c.group === g);
      lines.push("", `*${b.groups[g]}*`);
      for (const c of cats) lines.push(`• ${b.cats[c.key].title}: ${chosen(c.key)}`);
    }
    lines.push("", `${b.powerDraw}: ~${power.draw} W · ${b.powerRec}: ${power.recommended} W+`);
    if (notes.trim()) lines.push("", notes.trim());
    lines.push("", b.closing);
    return lines.join("\n");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [build, notes, locale]);

  const quick: { key: CategoryKey; on: string; label: string }[] = [
    { key: "monitor", on: "m27", label: b.cats.monitor.title },
    { key: "peripherals", on: "rgb-mech", label: b.cats.peripherals.title },
    { key: "headset", on: "wired", label: b.cats.headset.title },
  ];

  return (
    <div className="pb-24">
      {/* Ready builds */}
      <section aria-labelledby="presets-title" className="shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="presets-title" className="display display-md">
              {b.presetsTitle}
            </h2>
            <p className="mt-2 text-steel">{b.presetsIntro}</p>
          </div>
        </div>
        <ul className="mt-6 grid gap-3 md:grid-cols-3">
          {presets.map((p) => {
            const on = preset === p.id;
            const line = (key: CategoryKey) => getCategory(key).options.find((o) => o.id === p.build[key][0])?.name[locale];
            return (
              <li key={p.id}>
                <div className={cn("flex h-full flex-col rounded-[12px] p-6 transition-colors", on ? "bg-ink text-enamel" : "bg-plinth")}>
                  <p className={cn("flex items-center gap-2 text-sm font-semibold", on ? "text-signal" : "text-cobalt")}>
                    <Sparkles className="size-4" aria-hidden />
                    {p.name[locale]}
                  </p>
                  <p className={cn("mt-2", on ? "text-enamel/75" : "text-ink/75")}>{p.tagline[locale]}</p>
                  <dl className="mt-5 grid gap-1.5 text-sm">
                    {(["cpu", "gpu", "ram", "storage"] as CategoryKey[]).map((k) => (
                      <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-2">
                        <dt className={on ? "text-enamel/55" : "text-steel"}>{b.cats[k].title}</dt>
                        <dd className="font-medium">
                          <bdi>{line(k)}</bdi>
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <button
                    type="button"
                    onClick={() => {
                      setPreset(p.id);
                      apply(p.build);
                      document.getElementById("part-cpu")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={cn("btn mt-6 w-full justify-center", on ? "btn-signal" : "btn-ink")}
                  >
                    {on ? (
                      <>
                        <Check className="size-4" aria-hidden /> {b.presetActive}
                      </>
                    ) : (
                      b.presetUse
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Part menu for smaller screens */}
      <nav
        aria-label={b.jump}
        className="sticky top-[calc(var(--header-h)-1px)] z-30 mt-12 border-y border-[var(--line)] bg-enamel/95 backdrop-blur xl:hidden"
      >
        <ul className="no-scrollbar shell flex gap-1.5 overflow-x-auto py-2">
          {categories.map((c) => (
            <li key={c.key} className="shrink-0">
              <a
                href={`#part-${c.key}`}
                className={cn(
                  "flex min-h-10 items-center rounded-full px-3.5 text-sm font-semibold transition-colors",
                  active === c.key ? "bg-ink text-enamel" : "bg-plinth hover:bg-mist",
                )}
              >
                {b.cats[c.key].title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="shell mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] xl:mt-14 xl:grid-cols-[13rem_minmax(0,1fr)_24rem] xl:gap-12">
        {/* Side menu */}
        <nav aria-label={b.jump} className="hidden xl:block">
          <div className="sticky top-[calc(var(--header-h)+1.5rem)] grid gap-6">
            {groups.map((g) => (
              <div key={g}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-steel">{b.groups[g]}</p>
                <ul className="grid gap-0.5 border-s border-[var(--line)]">
                  {categories
                    .filter((c) => c.group === g)
                    .map((c) => (
                      <li key={c.key}>
                        <a
                          href={`#part-${c.key}`}
                          aria-current={active === c.key ? "true" : undefined}
                          className={cn(
                            "-ms-px grid border-s-2 py-1.5 ps-3 transition-colors",
                            active === c.key ? "border-cobalt text-ink" : "border-transparent text-ink/70 hover:text-ink",
                          )}
                        >
                          <span className="text-sm font-semibold">{b.cats[c.key].title}</span>
                          <bdi className="block truncate text-xs text-steel">{chosen(c.key)}</bdi>
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* Parts */}
        <form
          id="pc-builder"
          className="grid min-w-0 gap-14"
          onSubmit={(e) => {
            e.preventDefault();
            window.open(whatsappLink(message, "pc"), "_blank", "noopener,noreferrer");
          }}
        >
          {groups.map((g) => (
            <div key={g} className="grid gap-12">
              <h2 className="display display-sm border-b-2 border-ink pb-3">{b.groups[g]}</h2>
              {categories
                .filter((c) => c.group === g)
                .map((c) => {
                  const n = categories.findIndex((x) => x.key === c.key) + 1;
                  const filterId = filters[c.key] ?? "all";
                  const filter = c.filters?.find((f) => f.id === filterId);
                  let options = c.options.filter((o) => (filter ? filter.match(o) : true));
                  if (c.key === "board") options = options.filter((o) => o.platform === cpu?.platform);
                  return (
                    <fieldset key={c.key} id={`part-${c.key}`} className="grid scroll-mt-40 gap-4 xl:scroll-mt-28">
                      <legend className="sr-only">{b.cats[c.key].title}</legend>
                      <div aria-hidden className="flex items-baseline gap-3">
                        <span className="tabular text-sm text-steel">{String(n).padStart(2, "0")}</span>
                        <span className="display text-[clamp(1.35rem,2.2vw,1.85rem)]">{b.cats[c.key].title}</span>
                      </div>
                      <p className="-mt-2 max-w-[62ch] text-[0.95rem] text-ink/70">{b.cats[c.key].help}</p>

                      {c.filters && (
                        <div role="group" aria-label={b.cats[c.key].title} className="flex flex-wrap gap-1.5">
                          {c.filters.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              aria-pressed={filterId === f.id}
                              onClick={() => setFilters((prev) => ({ ...prev, [c.key]: f.id }))}
                              className={cn(
                                "min-h-9 rounded-full px-3.5 text-sm font-semibold transition-colors",
                                filterId === f.id ? "bg-cobalt text-white" : "bg-plinth hover:bg-mist",
                              )}
                            >
                              {b.filters[f.id as keyof typeof b.filters]}
                            </button>
                          ))}
                        </div>
                      )}
                      {c.key === "board" && cpu && (
                        <p className="text-sm font-medium text-cobalt">{b.boardNote.replace("{platform}", cpu.platform === "intel" ? "Intel" : "AMD")}</p>
                      )}

                      <div className={cn("grid gap-2", c.key === "budget" ? "sm:grid-cols-3 xl:grid-cols-5" : "sm:grid-cols-2")}>
                        {options.map((o) => (
                          <OptionCard
                            key={o.id}
                            option={o}
                            name={c.key}
                            multi={c.multi}
                            on={build[c.key]?.includes(o.id) ?? false}
                            onChoose={() => choose(c.key, o.id, c.multi)}
                            locale={locale}
                            badge={o.badge ? b.badges[o.badge] : undefined}
                            warn={
                              c.key === "psu" && (o.capacity ?? 0) < power.recommended
                                ? `${power.recommended} W+`
                                : c.key === "cooler" && cpu && (o.cooling ?? 0) < (cpu.heat ?? 1)
                                  ? b.notices.cooler
                                  : undefined
                            }
                            disabled={c.key === "psu" && (o.capacity ?? 0) < power.recommended}
                            compact={c.key === "budget"}
                          />
                        ))}
                      </div>
                    </fieldset>
                  );
                })}
              {g === "details" && (
                <div className="grid gap-3">
                  <label htmlFor={notesId} className="display text-[clamp(1.35rem,2.2vw,1.85rem)]">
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
              )}
            </div>
          ))}
        </form>

        {/* Summary */}
        <aside aria-labelledby="build-summary" className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <div
            data-lenis-prevent
            data-theme="dark"
            className="overflow-hidden rounded-[12px] bg-night text-enamel lg:max-h-[calc(100svh-var(--header-h)-2.5rem)] lg:overflow-y-auto"
          >
            <div className="relative aspect-[8/5] px-3 pt-4">
              <BuildPreview look={look} />
            </div>
            <div className="flex flex-wrap gap-1.5 px-5 pt-2">
              {quick.map((q) => {
                const on = build[q.key][0] !== "none";
                return (
                  <button
                    key={q.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(q.key, on ? "none" : q.on)}
                    className={cn(
                      "flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
                      on ? "bg-signal text-ink" : "bg-enamel/10 text-enamel/80 hover:bg-enamel/20",
                    )}
                  >
                    {on ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
                    {q.label}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-6 p-5">
              <h2 id="build-summary" className="display text-[1.6rem]">
                {b.summary}
              </h2>

              {/* Compatibility */}
              <section aria-label={b.compatTitle} className="grid gap-2" aria-live="polite">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-enamel/50">{b.compatTitle}</p>
                {notices.map((nt) => (
                  <div
                    key={nt.code}
                    className={cn(
                      "flex items-start gap-2.5 rounded-[8px] px-3 py-2.5 text-sm",
                      nt.tone === "ok" && "bg-[#123b2a] text-[#b9f5d2]",
                      nt.tone === "auto" && "bg-cobalt/30 text-enamel",
                      nt.tone === "warn" && "bg-signal/15 text-signal-light",
                    )}
                  >
                    {nt.tone === "ok" ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                    ) : nt.tone === "auto" ? (
                      <Wand2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    )}
                    <span className="flex-1">{b.notices[nt.code as keyof typeof b.notices]}</span>
                    {nt.fix && (
                      <button type="button" onClick={() => fix(nt)} className="shrink-0 rounded-full bg-signal px-2.5 py-0.5 text-xs font-bold text-ink">
                        {b.notices.fix}
                      </button>
                    )}
                  </div>
                ))}
              </section>

              {/* Power */}
              <section aria-label={b.powerTitle} className="grid grid-cols-2 gap-2">
                <div className="rounded-[8px] bg-enamel/[0.06] p-3">
                  <p className="text-xs text-enamel/55">{b.powerDraw}</p>
                  <p className="tabular mt-1 flex items-center gap-1.5 text-lg font-semibold">
                    <Zap className="size-4 text-signal" aria-hidden />
                    <span dir="ltr">~{power.draw} W</span>
                  </p>
                </div>
                <div className="rounded-[8px] bg-enamel/[0.06] p-3">
                  <p className="text-xs text-enamel/55">{b.powerRec}</p>
                  <p className="tabular mt-1 text-lg font-semibold">
                    <span dir="ltr">{pick(build, "psu")?.capacity} W</span>
                  </p>
                </div>
              </section>

              {/* Performance */}
              <section aria-label={b.perfTitle} className="grid gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-enamel/50">{b.perfTitle}</p>
                {(["p1080", "p1440", "p4k", "creator"] as const).map((k) => {
                  const score = perf[k];
                  return (
                    <div key={k} className="grid gap-1.5">
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span>{b.perf[k]}</span>
                        <span className="text-xs text-enamel/65">{b.tiers[tierOf(score)]}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-enamel/10" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-label={b.perf[k]}>
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,#2440f0,#3fd0ff,#ffd31a)] transition-[width] duration-700 ease-[var(--ease-out-expo)]"
                          style={{ width: `${Math.max(4, score)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                <p className="text-xs text-enamel/45">{b.perfNote}</p>
              </section>

              {/* Configuration */}
              <section aria-label={b.summary} className="grid gap-4">
                {groups.map((g) => (
                  <div key={g}>
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-enamel/50">{b.groups[g]}</p>
                    <dl className="grid gap-1.5 text-sm">
                      {categories
                        .filter((c) => c.group === g)
                        .map((c) => (
                          <div key={c.key} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-enamel/10 pb-1.5">
                            <dt className="text-enamel/55">{b.cats[c.key].title}</dt>
                            <dd className="font-medium">
                              <bdi>{chosen(c.key)}</bdi>
                            </dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                ))}
              </section>

              <div className="grid gap-2">
                <button type="submit" form="pc-builder" className="btn btn-signal press w-full justify-center">
                  <WhatsAppIcon className="size-5" />
                  {b.send}
                </button>
                <button
                  type="button"
                  onClick={(e) => addBuild(e.currentTarget)}
                  className={cn("btn press w-full justify-center transition-colors", addedBuild ? "bg-[#2fbf71] text-white" : "bg-enamel/10 text-enamel hover:bg-enamel/20")}
                >
                  {addedBuild ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
                  {addedBuild ? dict.cart.added : dict.cart.addBuild}
                </button>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(message);
                        setCopied(true);
                        window.setTimeout(() => setCopied(false), 2000);
                      } catch {
                        /* clipboard blocked: nothing to do */
                      }
                    }}
                    className="flex items-center gap-2 text-sm text-enamel/75 hover:text-enamel"
                  >
                    <ClipboardCopy className="size-4" aria-hidden />
                    <span aria-live="polite">{copied ? b.copied : b.copy}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreset("pro");
                      apply(defaultBuild);
                      setNotes("");
                    }}
                    className="flex items-center gap-2 text-sm text-enamel/75 hover:text-enamel"
                  >
                    <RotateCcw className="size-4" aria-hidden />
                    {b.reset}
                  </button>
                </div>
              </div>
              <p className="text-xs text-enamel/50">{b.note}</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Phone: build summary bar above the tab bar */}
      <div className="fixed inset-x-3 z-[58] lg:hidden" style={{ bottom: "calc(4.6rem + env(safe-area-inset-bottom))" }}>
        <div className="flex items-center gap-2 rounded-[20px] bg-night/95 p-2 ps-4 text-enamel shadow-[0_18px_40px_-14px_rgb(7_11_31/0.7)] ring-1 ring-white/10 backdrop-blur-xl" data-theme="dark">
          <a href="#build-summary" className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-xs text-enamel/60">
              {notices.some((x) => x.tone === "warn") ? <AlertTriangle className="size-3.5 text-signal" aria-hidden /> : <CheckCircle2 className="size-3.5 text-[#2fbf71]" aria-hidden />}
              {b.summary}
            </p>
            <p className="truncate text-sm font-semibold">
              <bdi>{chosen("gpu")}</bdi>
            </p>
          </a>
          <button
            type="button"
            onClick={(e) => addBuild(e.currentTarget)}
            aria-label={dict.cart.addBuild}
            className={cn("press grid size-11 shrink-0 place-items-center rounded-[12px]", addedBuild ? "bg-[#2fbf71] text-white" : "bg-enamel/10")}
          >
            {addedBuild ? <Check className="size-5" strokeWidth={3} aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
          </button>
          <button type="submit" form="pc-builder" aria-label={b.send} className="press grid size-11 shrink-0 place-items-center rounded-[12px] bg-signal text-ink">
            <WhatsAppIcon className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

function OptionCard({
  option: o,
  name,
  multi,
  on,
  onChoose,
  locale,
  badge,
  warn,
  disabled,
  compact,
}: {
  option: PartOption;
  name: string;
  multi?: boolean;
  on: boolean;
  onChoose: () => void;
  locale: "en" | "ar";
  badge?: string;
  warn?: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer gap-3 rounded-[10px] border-2 px-4 py-3.5 transition-[border-color,background-color,transform] duration-300",
        "has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cobalt",
        compact ? "min-h-14 items-center" : "min-h-24 items-start",
        on ? "border-cobalt bg-cobalt text-white" : "border-transparent bg-plinth hover:-translate-y-0.5 hover:border-mist",
        disabled && !on && "cursor-not-allowed opacity-45 hover:translate-y-0 hover:border-transparent",
      )}
    >
      <input
        type={multi ? "checkbox" : "radio"}
        name={name}
        value={o.id}
        checked={on}
        disabled={disabled && !on}
        onChange={onChoose}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center border-2",
          multi ? "rounded-[4px]" : "rounded-full",
          on ? "border-signal bg-signal text-ink" : "border-ink/30",
        )}
      >
        {on && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className="grid min-w-0 flex-1 gap-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <bdi className="font-semibold leading-snug">{o.name[locale]}</bdi>
          {badge && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide",
                on ? "bg-signal text-ink" : o.badge === "top" ? "bg-ink text-enamel" : o.badge === "value" ? "bg-[#d6f5e3] text-[#0b5a32]" : "bg-cobalt text-white",
              )}
            >
              {badge}
            </span>
          )}
        </span>
        {o.specs[locale] && <span className={cn("text-sm", on ? "text-white/80" : "text-ink/70")}>{o.specs[locale]}</span>}
        {o.hint && <span className={cn("text-xs", on ? "text-white/65" : "text-steel")}>{o.hint[locale]}</span>}
        {o.glow && o.glow.length > 0 && (
          <span aria-hidden className="mt-1 h-1.5 w-24 rounded-full" style={{ background: `linear-gradient(90deg, ${o.glow.join(",")})` }} />
        )}
        {warn && (
          <span className={cn("mt-1 flex items-center gap-1.5 text-xs font-semibold", on ? "text-signal-light" : "text-[#9a5b00]")}>
            <AlertTriangle className="size-3.5" aria-hidden />
            {warn}
          </span>
        )}
      </span>
    </label>
  );
}
