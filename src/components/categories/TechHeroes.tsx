"use client";

import { useLocale } from "@/components/layout/LocaleProvider";
import { brandsByLine } from "@/data/company";

function Intro({ title, intro, count, light }: { title: string; intro: string; count: number; light?: boolean }) {
  const { dict } = useLocale();
  return (
    <div>
      <p className={`tabular text-sm ${light ? "text-white/65" : "text-steel"}`}>
        {count} {dict.common.products}
      </p>
      <h1 className="display display-xl mt-3 max-w-[10ch]">{title}</h1>
      <p className={`lede mt-5 ${light ? "text-white/80" : "text-ink/80"}`}>{intro}</p>
    </div>
  );
}

/** A server cabinet whose drive lights are working. */
export function ServersHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const units = Array.from({ length: 11 });
  return (
    <section data-theme="dark" data-adaptive className="relative overflow-hidden bg-night pb-20 pt-[calc(var(--header-h)+3rem)] text-white">
      <div className="shell grid items-end gap-12 lg:grid-cols-[1fr_minmax(0,26rem)]">
        <Intro title={dict.categories.servers.title} intro={dict.categories.servers.intro} count={count} light />
        <div aria-hidden className="mx-auto w-full max-w-[26rem] rounded-[10px] bg-[#070b1f] p-3 shadow-[0_40px_80px_-30px_rgb(36_64_240/0.45)] ring-1 ring-white/10">
          <div className="grid gap-1.5 rounded-[6px] bg-black/40 p-3">
            {units.map((_, u) => (
              <div key={u} className={`flex h-9 items-center gap-1.5 rounded-[3px] px-2 ${u % 4 === 3 ? "bg-[#1a2a8a]" : "bg-[#121a45]"}`}>
                <span className="h-3 w-2 rounded-[1px] bg-white/30" />
                <span className="flex flex-1 gap-1">
                  {Array.from({ length: u % 4 === 3 ? 12 : 6 }, (_, i) => (
                    <span key={i} className="h-5 flex-1 rounded-[2px] bg-white/[0.06]" />
                  ))}
                </span>
                {[0, 1, 2].map((l) => (
                  <span
                    key={l}
                    className="led size-1.5 rounded-full bg-[#3dcb73]"
                    style={{ animationDelay: `${((u * 7 + l * 13) % 17) * 0.13}s`, animationDuration: `${0.6 + ((u + l) % 5) * 0.25}s` }}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between px-1 text-[0.7rem] text-white/50">
            {brandsByLine.find((b) => b.key === "servers")!.brands.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** A receipt prints the department's brands. */
export function PosHero({ count }: { count: number }) {
  const { locale, dict } = useLocale();
  const brands = brandsByLine.find((b) => b.key === "pos")!.brands;
  return (
    <section data-theme="light" className="keep-light relative overflow-hidden bg-[#f6ebc4] pb-16 pt-[calc(var(--header-h)+3rem)]">
      <div className="shell grid items-start gap-12 lg:grid-cols-[1fr_minmax(0,22rem)]">
        <Intro title={dict.categories.pos.title} intro={dict.categories.pos.intro} count={count} />
        <div aria-hidden className="mx-auto w-full max-w-[22rem]">
          <div className="h-5 rounded-t-[10px] bg-ink" />
          <div className="receipt mx-3 bg-white px-6 pb-8 pt-6 font-display text-[0.92rem] text-ink shadow-[0_30px_50px_-30px_rgb(14_20_48/0.5)]">
            <p className="text-center font-bold">Best point</p>
            <p className="text-center text-xs text-ink/60" dir="ltr">Al Sabkha Road, Deira</p>
            <div className="my-4 border-t border-dashed border-ink/30" />
            {brands.map((b) => (
              <p key={b} className="flex justify-between">
                <span>{b}</span>
                <span className="text-cobalt">✓</span>
              </p>
            ))}
            <div className="my-4 border-t border-dashed border-ink/30" />
            <p className="flex justify-between font-bold">
              <span>{locale === "ar" ? "السعر" : "Price"}</span>
              <span>{dict.common.enquirePrice}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A small network map with traffic moving between brands. */
export function NetworkHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const brands = brandsByLine.find((b) => b.key === "network")!.brands;
  const nodes = brands.map((b, i) => {
    const a = (i / brands.length) * Math.PI * 2 - Math.PI / 2;
    return { b, x: 250 + Math.cos(a) * 180, y: 220 + Math.sin(a) * 160 };
  });
  return (
    <section data-theme="dark" className="relative overflow-hidden bg-cobalt pb-16 pt-[calc(var(--header-h)+3rem)] text-white">
      <div className="shell grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,32rem)]">
        <Intro title={dict.categories.network.title} intro={dict.categories.network.intro} count={count} light />
        <svg viewBox="0 0 500 440" aria-hidden className="w-full">
          {nodes.map((n, i) => (
            <g key={n.b}>
              <line x1="250" y1="220" x2={n.x.toFixed(1)} y2={n.y.toFixed(1)} stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
              <line
                x1="250"
                y1="220"
                x2={n.x.toFixed(1)}
                y2={n.y.toFixed(1)}
                stroke="#ffe066"
                strokeWidth="3"
                strokeDasharray="6 26"
                className="packet"
                style={{ animationDelay: `${i * -0.37}s` }}
              />
            </g>
          ))}
          {nodes.map((n) => (
            <g key={`${n.b}-n`}>
              <circle cx={n.x.toFixed(1)} cy={n.y.toFixed(1)} r="34" fill="#1529b8" stroke="#ffd31a" strokeWidth="2" />
              <text x={n.x.toFixed(1)} y={(n.y + 4).toFixed(1)} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="600" fontFamily="var(--font-display)">
                {n.b}
              </text>
            </g>
          ))}
          <circle cx="250" cy="220" r="46" fill="#fff" />
          <circle cx="250" cy="220" r="46" fill="none" stroke="#ffd31a" strokeWidth="3" className="pulse-ring" />
          <text x="250" y="226" textAnchor="middle" fill="#2440f0" fontSize="15" fontWeight="700" fontFamily="var(--font-display)">
            bp
          </text>
        </svg>
      </div>
    </section>
  );
}
