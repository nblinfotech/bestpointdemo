"use client";

import { useEffect } from "react";

/**
 * Standard scroll reveal for the whole site.
 *
 *   data-reveal            the element fades up when it enters the viewport
 *   data-reveal="fade"     fade only; also "scale" and "side"
 *   data-reveal-group      its children reveal one after another
 *
 * Content is only hidden once JavaScript is running (html[data-reveals]): an
 * inline head script sets it before paint, with a fallback timer that shows
 * everything if the app never hydrates. Reduced motion shows everything.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    const w = window as Window & { __revealFallback?: number };
    window.clearTimeout(w.__revealFallback);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.removeAttribute("data-reveals");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.setAttribute("data-revealed", "");
          io.unobserve(el);
          // Once finished, step out of the way so the element's own
          // transitions (hover lifts, accordions) work as designed.
          const stagger = el.hasAttribute("data-reveal-group") ? Math.min(el.children.length, 12) * 80 : 0;
          const delay = parseInt(getComputedStyle(el).getPropertyValue("--reveal-delay")) || 0;
          window.setTimeout(() => {
            el.removeAttribute("data-reveal");
            el.removeAttribute("data-reveal-group");
            el.removeAttribute("data-revealed");
          }, 1200 + stagger + delay);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll("[data-reveal], [data-reveal-group]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el.hasAttribute("data-reveal-group")) {
          Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(Math.min(i, 12))));
        }
        io.observe(el);
      });
    };

    scan();
    root.setAttribute("data-reveals", "ready");
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      root.removeAttribute("data-reveals");
    };
  }, []);

  return null;
}
