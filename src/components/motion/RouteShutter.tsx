"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Page transition: when an internal link to another page is clicked the
 * shutter drops; when the new route renders it rolls back up.
 */
export function RouteShutter() {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(pathname);
  const safety = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset.noShutter !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      ref.current?.setAttribute("data-state", "down");
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(() => ref.current?.setAttribute("data-state", "up"), 4000);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    const el = ref.current;
    if (!el || el.getAttribute("data-state") !== "down") return;
    const id = window.setTimeout(() => el.setAttribute("data-state", "up"), 180);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return (
    <div
      ref={ref}
      aria-hidden
      data-state="up"
      data-theme="dark" className="route-shutter slats pointer-events-none fixed inset-0 z-[90] -translate-y-full transition-transform duration-[650ms] ease-[var(--ease-shutter)] data-[state=down]:translate-y-0 data-[state=down]:duration-[420ms]"
    >
      <span className="absolute inset-x-0 bottom-0 h-4 bg-[#0e1430]">
        <span className="absolute left-1/2 top-1 h-2 w-20 -translate-x-1/2 rounded-sm bg-signal" />
      </span>
    </div>
  );
}
