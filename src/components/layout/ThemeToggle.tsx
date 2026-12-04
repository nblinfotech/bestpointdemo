"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { useLocale } from "./LocaleProvider";

export type Mode = "light" | "dark";
const KEY = "bp-mode";

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => mo.disconnect();
}

/** Current colour mode; dark is the default. */
export function useMode(): Mode {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.mode === "dark" ? "dark" : "light"),
    () => "dark",
  );
}

function apply(mode: Mode) {
  const root = document.documentElement;
  if (mode === "dark") root.dataset.mode = "dark";
  else delete root.dataset.mode;
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    /* remembered for this visit only */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mode === "dark" ? "#0a0f24" : "#eef0ec");
}

/**
 * Switches mode with a circular reveal from the toggle (View Transitions),
 * or a soft colour fade where that is not supported.
 */
function switchMode(next: Mode, from: HTMLElement) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduced) {
    const root = document.documentElement;
    root.classList.add("mode-fade");
    apply(next);
    window.setTimeout(() => root.classList.remove("mode-fade"), 450);
    return;
  }
  const r = from.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const t = doc.startViewTransition(() => apply(next));
  t.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  });
}

/** Pill switch with a sliding knob: sun for light, moon for dark. */
export function ThemeToggle({ className, tone = "auto" }: { className?: string; tone?: "auto" | "onDark" }) {
  const { dict, dir } = useLocale();
  const mode = useMode();
  const dark = mode === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? dict.nav.themeToLight : dict.nav.themeToDark}
      title={dark ? dict.nav.themeToLight : dict.nav.themeToDark}
      onClick={(e) => switchMode(dark ? "light" : "dark", e.currentTarget)}
      className={cn(
        "press relative flex h-9 w-[3.9rem] shrink-0 items-center rounded-full p-1 transition-colors duration-500",
        tone === "onDark" ? "bg-enamel/12 ring-1 ring-enamel/20" : "bg-ink/[0.08] ring-1 ring-ink/10",
        dark && "bg-cobalt/40 ring-cobalt/50",
        className,
      )}
    >
      <span aria-hidden className={cn("flex w-full justify-between px-1.5 opacity-60", tone === "onDark" ? "text-enamel" : "text-current")}>
        <Sun className="size-3.5" />
        <Moon className="size-3.5" />
      </span>
      <motion.span
        aria-hidden
        className="absolute start-1 top-1 grid size-7 place-items-center rounded-full bg-signal text-ink shadow-[0_4px_10px_-2px_rgb(0_0_0/0.35)]"
        initial={false}
        animate={{ x: dark ? (dir === "rtl" ? -26 : 26) : 0, rotate: dark ? 360 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      >
        {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </motion.span>
    </button>
  );
}

/** Runs before paint so the saved mode never flashes. Dark unless the visitor chose light. */
export const modeScript = `try{if(localStorage.getItem('${KEY}')==='light'){delete document.documentElement.dataset.mode}}catch(e){}`;
