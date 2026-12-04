"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Wordmark } from "@/components/ui/Wordmark";
import { useLocale } from "@/components/layout/LocaleProvider";

/**
 * First-visit loader: the showroom's roller shutter goes up.
 * Shown once per browser session. An inline script in the layout marks
 * <html data-intro="skip"> before paint for repeat visits and reduced motion,
 * so returning visitors never see a flash.
 */
export function IntroShutter() {
  const ref = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const { dict, locale } = useLocale();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.documentElement.dataset.intro === "skip") {
      // Hidden by CSS; never remove a React-owned node.
      el.style.display = "none";
      return;
    }
    try {
      sessionStorage.setItem("bp-intro", "1");
    } catch {}
    document.documentElement.style.overflow = "hidden";
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflow = "";
        el.style.display = "none";
      },
    });
    tl.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.inOut" })
      .to(el.querySelector("[data-intro-content]"), { y: -24, opacity: 0, duration: 0.35, ease: "power2.in" })
      .to(el, { yPercent: -100, duration: 1.05, ease: "expo.inOut" }, "-=0.1");
    return () => {
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={ref}
      data-theme="dark"
      className="intro-shutter slats fixed inset-0 z-[100] flex flex-col items-center justify-center text-enamel"
      role="status"
      aria-label={dict.shutter.opening}
    >
      <div data-intro-content className="flex flex-col items-center gap-6 px-6 text-center">
        <Wordmark tone="light" className="text-[clamp(2.5rem,8vw,5.5rem)]" />
        <p className="text-sm text-enamel/80">{locale === "ar" ? "شريكك الموثوق لكل احتياجاتك التقنية" : "Your trusted partner for all your technology needs"}</p>
        <span className="block h-[3px] w-48 overflow-hidden bg-enamel/20">
          <span ref={bar} className="block h-full w-full origin-left bg-signal rtl:origin-right" />
        </span>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-5 bg-[#0e1430]">
        <span className="absolute left-1/2 top-1 h-2.5 w-24 -translate-x-1/2 rounded-sm bg-[#5a6fff]" />
      </span>
    </div>
  );
}
