"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";

/** Google Map, loaded only when it scrolls near the viewport. */
export function MapEmbed({ title, className = "" }: { title: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`relative min-h-80 overflow-hidden rounded-[4px] bg-[#1b2c9c] ${className}`}>
      {load && (
        <iframe
          title={title}
          src={site.maps.embed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 size-full border-0 [filter:grayscale(1)_contrast(1.05)]"
          allowFullScreen
        />
      )}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-cobalt mix-blend-screen opacity-30" />
    </div>
  );
}
