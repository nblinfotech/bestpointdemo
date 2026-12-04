"use client";

import { createContext, useCallback, useContext, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleHelp, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Bi } from "@/lib/admin/storage";

/* ── Layout ─────────────────────────────────────────────── */

export function PageHeader({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="font-display text-[1.75rem] font-bold leading-tight text-[#0e1430] md:text-[2rem]">{title}</h1>
        {intro && <p className="mt-1.5 text-[1.02rem] leading-relaxed text-[#4b5470]">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ className, children, title, hint }: { className?: string; children: ReactNode; title?: string; hint?: string }) {
  return (
    <section className={cn("rounded-[18px] bg-white p-5 shadow-[0_1px_2px_rgb(14_20_48/0.06),0_8px_24px_-12px_rgb(14_20_48/0.12)] ring-1 ring-[#e3e6ee] md:p-6", className)}>
      {title && (
        <div className="mb-4 flex items-center gap-2">
          <h2 className="font-display text-[1.12rem] font-semibold text-[#0e1430]">{title}</h2>
          {hint && <Help text={hint} />}
        </div>
      )}
      {children}
    </section>
  );
}

/* ── Buttons ────────────────────────────────────────────── */

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "plain" | "danger" | "yellow" | "ghost"; size?: "md" | "lg" };
export function Btn({ tone = "primary", size = "md", className, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        "press inline-flex items-center justify-center gap-2 rounded-[12px] font-display font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "lg" ? "min-h-14 px-6 text-[1.05rem]" : "min-h-11 px-4 text-[0.95rem]",
        tone === "primary" && "bg-[#2440f0] text-white hover:bg-[#1529b8]",
        tone === "yellow" && "bg-[#ffd31a] text-[#0e1430] hover:bg-[#ffe066]",
        tone === "plain" && "bg-white text-[#0e1430] ring-1 ring-[#d5d9e3] hover:bg-[#f4f5f8]",
        tone === "ghost" && "text-[#2440f0] hover:bg-[#eef1ff]",
        tone === "danger" && "bg-[#fdecec] text-[#c62828] hover:bg-[#fbd9d9]",
        className,
      )}
    />
  );
}

/* ── Form controls ──────────────────────────────────────── */

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block font-semibold text-[#0e1430]">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-[#5b6480]">{description}</span>}
      </label>
      <Switch id={id} checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export function Switch({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id?: string }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-8 w-14 shrink-0 rounded-full transition-colors", checked ? "bg-[#1fa463]" : "bg-[#c9cfdc]")}
    >
      <motion.span
        className="absolute top-1 size-6 rounded-full bg-white shadow"
        animate={{ left: checked ? 28 : 4 }}
        transition={{ type: "spring", stiffness: 600, damping: 35 }}
      />
    </button>
  );
}

const inputCls =
  "w-full rounded-[12px] border border-[#d5d9e3] bg-white px-4 py-3 text-[1rem] text-[#0e1430] outline-none transition placeholder:text-[#9aa1b5] focus:border-[#2440f0] focus:ring-4 focus:ring-[#2440f0]/15";

export function Field({
  label,
  help,
  value,
  onChange,
  placeholder,
  type = "text",
  multiline,
  dir,
  inputMode,
}: {
  label: string;
  help?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  multiline?: boolean;
  dir?: "ltr" | "rtl";
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold text-[#0e1430]">
        {label}
      </label>
      {multiline ? (
        <textarea id={id} dir={dir} rows={4} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "resize-y leading-relaxed")} />
      ) : (
        <input id={id} dir={dir} type={type} inputMode={inputMode} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      )}
      {help && <p className="mt-1.5 text-sm text-[#5b6480]">{help}</p>}
    </div>
  );
}

/** One piece of text in English and Arabic, side by side on wide screens. */
export function BiField({ label, help, value, onChange, multiline }: { label: string; help?: string; value: Bi; onChange: (v: Bi) => void; multiline?: boolean }) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-semibold text-[#0e1430]">{label}</legend>
      <div className="grid gap-3 md:grid-cols-2">
        <LangInput lang="EN" value={value.en} onChange={(en) => onChange({ ...value, en })} multiline={multiline} />
        <LangInput lang="ع" value={value.ar} onChange={(ar) => onChange({ ...value, ar })} multiline={multiline} rtl placeholder="Arabic (optional, English shows if empty)" />
      </div>
      {help && <p className="mt-1.5 text-sm text-[#5b6480]">{help}</p>}
    </fieldset>
  );
}

function LangInput({ lang, value, onChange, multiline, rtl, placeholder }: { lang: string; value: string; onChange: (v: string) => void; multiline?: boolean; rtl?: boolean; placeholder?: string }) {
  const id = useId();
  return (
    <div className="relative">
      <label htmlFor={id} className={cn("absolute top-3 grid h-6 min-w-8 place-items-center rounded-md bg-[#eef1ff] px-1.5 text-xs font-bold text-[#2440f0]", rtl ? "left-3" : "right-3")}>
        <span className="sr-only">{rtl ? "Arabic" : "English"}</span>
        <span aria-hidden>{lang}</span>
      </label>
      {multiline ? (
        <textarea id={id} rows={4} dir={rtl ? "rtl" : "ltr"} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "resize-y leading-relaxed", rtl ? "pl-14 font-arabic" : "pr-14")} />
      ) : (
        <input id={id} dir={rtl ? "rtl" : "ltr"} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, rtl ? "pl-14 font-arabic" : "pr-14")} />
      )}
    </div>
  );
}

/* ── Help bubble ────────────────────────────────────────── */

export function Help({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex">
      <button type="button" aria-label="Help" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="grid size-7 place-items-center rounded-full text-[#69728a] hover:bg-[#eef1ff] hover:text-[#2440f0]">
        <CircleHelp className="size-[1.15rem]" aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            role="note"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute left-0 top-9 z-30 w-72 rounded-[12px] bg-[#0e1430] p-3.5 pr-9 text-sm font-normal leading-relaxed text-white shadow-xl"
          >
            {text}
            <button type="button" aria-label="Close help" onClick={() => setOpen(false)} className="absolute right-2 top-2 grid size-6 place-items-center rounded-full hover:bg-white/10">
              <X className="size-4" aria-hidden />
            </button>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/* ── Toasts (with Undo) ─────────────────────────────────── */

type Toast = { id: number; text: string; undo?: () => void; tone: "ok" | "warn" };
const ToastCtx = createContext<(text: string, opts?: { undo?: () => void; tone?: Toast["tone"] }) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, opts?: { undo?: () => void; tone?: Toast["tone"] }) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, undo: opts?.undo, tone: opts?.tone ?? "ok" }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), opts?.undo ? 6000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-4 md:bottom-6">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className={cn("pointer-events-auto flex min-h-12 items-center gap-4 rounded-[14px] px-5 py-2 text-[0.98rem] text-white shadow-2xl", t.tone === "warn" ? "bg-[#b4461f]" : "bg-[#0e1430]")}
            >
              <span>{t.text}</span>
              {t.undo && (
                <button
                  type="button"
                  onClick={() => {
                    t.undo?.();
                    setToasts((all) => all.filter((x) => x.id !== t.id));
                  }}
                  className="rounded-lg px-2 py-1 font-display font-semibold text-[#ffd31a] hover:bg-white/10"
                >
                  Undo
                </button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ── Confirm dialog ─────────────────────────────────────── */

export function Confirm({ open, title, text, confirmLabel, onConfirm, onClose }: { open: boolean; title: string; text: string; confirmLabel: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[95] grid place-items-center bg-[#0e1430]/45 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-label={title}
            initial={{ scale: 0.94, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[20px] bg-white p-6 shadow-2xl"
          >
            <h2 className="font-display text-xl font-bold text-[#0e1430]">{title}</h2>
            <p className="mt-2 text-[#4b5470]">{text}</p>
            <div className="mt-6 flex justify-end gap-3">
              <Btn tone="plain" onClick={onClose} autoFocus>
                Keep it
              </Btn>
              <Btn
                tone="danger"
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
              >
                {confirmLabel}
              </Btn>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone: "green" | "blue" | "amber" | "grey" | "red" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8rem] font-semibold",
        tone === "green" && "bg-[#e3f6ec] text-[#137a47]",
        tone === "blue" && "bg-[#e8ecff] text-[#1f36c9]",
        tone === "amber" && "bg-[#fff3cf] text-[#8a5a00]",
        tone === "grey" && "bg-[#eef0f4] text-[#4b5470]",
        tone === "red" && "bg-[#fdecec] text-[#b42318]",
      )}
    >
      {children}
    </span>
  );
}
