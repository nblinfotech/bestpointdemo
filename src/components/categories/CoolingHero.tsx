"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { renderSrc } from "@/data/catalog";
import { useLocale } from "@/components/layout/LocaleProvider";

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Set the thermostat: the page cools down with it. */
export function CoolingHero({ count }: { count: number }) {
  const { dict } = useLocale();
  const [temp, setTemp] = useState(24);
  const id = useId();
  const t = (30 - temp) / 14; // 0 = warm, 1 = cold
  const bg = mix([246, 214, 160], [196, 232, 242], t);
  const flow = 0.25 + t * 0.75;

  return (
    <section
      data-theme="light"
      className="relative overflow-hidden pt-[calc(var(--header-h)+1rem)] transition-colors duration-500"
      style={{ backgroundColor: `rgb(${bg.join(",")})` }}
    >
      <div className="relative mx-auto mt-6 w-[min(92vw,58rem)]">
        <div className="relative aspect-[1000/270] overflow-hidden">
          <Image src={renderSrc("daikin-split-ac-2-ton")} alt="" width={1000} height={1000} unoptimized preload loading="eager" className="absolute inset-x-0 top-[-138%] w-full" />
        </div>
        <svg viewBox="0 0 1000 400" aria-hidden className="absolute inset-x-0 top-[92%] w-full" style={{ opacity: flow }}>
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d={`M${150 + i * 88} 0 C ${130 + i * 90} 120, ${190 + i * 84} 220, ${120 + i * 95} 400`}
              stroke="#8A2574"
              strokeOpacity={0.35}
              strokeWidth="2"
              fill="none"
              strokeDasharray="14 22"
              className="airflow"
              style={{ animationDuration: `${2.6 - t * 1.6}s`, animationDelay: `${-i * 0.3}s` }}
            />
          ))}
        </svg>
      </div>

      <div className="shell relative grid gap-8 pb-14 pt-[22vw] md:grid-cols-[1fr_auto] md:items-end md:pt-[14vw]">
        <div>
          <p className="tabular text-sm text-ink/60">
            {count} {dict.common.products}
          </p>
          <h1 className="display display-lg mt-3">{dict.categories.cooling.title}</h1>
          <p className="lede mt-4 text-ink/80">{dict.categories.cooling.intro}</p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <output htmlFor={id} className="display tabular text-[clamp(3.72rem,9.92vw,8.06rem)] leading-[0.95]" dir="ltr">
            {temp}°
          </output>
          <label htmlFor={id} className="text-sm text-ink/70">
            {dict.categories.cooling.dialLabel}
          </label>
          <input
            id={id}
            type="range"
            min={16}
            max={30}
            step={1}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            dir="ltr"
            className="thermo w-72 max-w-full"
            aria-valuetext={`${temp} °C`}
          />
        </div>
      </div>
    </section>
  );
}
