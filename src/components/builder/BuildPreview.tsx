"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/hooks/useMediaQuery";

/** Fan speed follows the graphics card: more power, faster fans. */
const fanSeconds: Record<string, number> = { igpu: 5, "4060": 3, "7800xt": 2.2, "4070s": 2, "4080s": 1.4, "4090": 1 };

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A desk that fills up as the customer builds: the tower always, then the
 * monitor, keyboard and mouse, and headset when they are added. Case colour,
 * RGB lighting, Wi-Fi and the graphics card all show on the tower.
 */
export function BuildPreview({ build }: { build: Record<string, string[]> }) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const has = (key: string, id: string) => build[key]?.includes(id) ?? false;
  const white = has("case", "white-rgb");
  const rgb = !has("case", "black-plain");
  const monitor = has("extras", "monitor");
  const keyboard = has("extras", "keyboard");
  const headset = has("extras", "headset");
  const windows = has("extras", "windows");
  const wifi = has("extras", "wifi");
  const spin = fanSeconds[build.gpu?.[0] ?? "4060"] ?? 3;

  const enter = (delay = 0) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    exit: reduced ? { opacity: 0 } : { opacity: 0, y: 16 },
    transition: { duration: 0.55, delay, ease: EASE },
  });

  const line = rgb ? `url(#${id("bp-rgb-line")})` : white ? "#9aa1ad" : "#3a4150";
  const ghost = { fill: "none", stroke: "rgb(238 240 236 / 0.16)", strokeWidth: 2, strokeDasharray: "6 6" } as const;

  return (
    <svg viewBox="0 0 640 400" className="size-full" role="img" aria-label="Preview of your build">
      <defs>
        <linearGradient id={id("bp-rgb")} x1="0" x2="1">
          <stop offset="0" stopColor="#2440F0" />
          <stop offset="0.5" stopColor="#3FD0FF" />
          <stop offset="1" stopColor="#FFD31A" />
        </linearGradient>
        <linearGradient id={id("bp-rgb-line")} gradientUnits="userSpaceOnUse" x1="92" y1="0" x2="346" y2="0">
          <stop offset="0" stopColor="#2440F0" />
          <stop offset="0.5" stopColor="#3FD0FF" />
          <stop offset="1" stopColor="#FFD31A" />
        </linearGradient>
        <linearGradient id={id("bp-case")} x1="0" x2="1">
          <stop offset="0" stopColor={white ? "#FFFFFF" : "#262B38"} />
          <stop offset="1" stopColor={white ? "#C9CED8" : "#0B0D14"} />
        </linearGradient>
        <radialGradient id={id("bp-glass")} cx="0.4" cy="0.3" r="0.9">
          <stop offset="0" stopColor={white ? "#F2F4F8" : "#1B2552"} />
          <stop offset="1" stopColor={white ? "#D5DAE3" : "#070B1F"} />
        </radialGradient>
        <linearGradient id={id("bp-screen")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0E1430" />
          <stop offset="0.6" stopColor="#2440F0" />
          <stop offset="1" stopColor="#FFD31A" />
        </linearGradient>
        <radialGradient id={id("bp-glow")}>
          <stop offset="0" stopColor={rgb ? "#2440F0" : "#2440F0"} stopOpacity={rgb ? 0.55 : 0.25} />
          <stop offset="1" stopColor="#2440F0" stopOpacity="0" />
        </radialGradient>
        <filter id={id("bp-blur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Room glow and desk */}
      <ellipse cx="512" cy="240" rx="170" ry="170" fill={`url(#${id("bp-glow")})`} />
      <rect x="0" y="352" width="640" height="48" fill="rgb(238 240 236 / 0.05)" />
      <rect x="0" y="352" width="640" height="3" fill="rgb(238 240 236 / 0.18)" />

      {/* Monitor */}
      <AnimatePresence initial={false}>
        {monitor ? (
          <motion.g key="monitor" {...enter()}>
            <path d="M170 352 L196 342 L220 342 L246 352 Z" fill="#1A1E29" />
            <rect x="199" y="282" width="18" height="62" rx="4" fill="#232836" />
            <rect x="40" y="70" width="336" height="214" rx="10" fill="#0B0D14" />
            <rect x="48" y="78" width="320" height="192" rx="4" fill={`url(#${id("bp-screen")})`} />
            <path d="M48 226 C130 186 210 246 290 206 S356 186 368 196 L368 270 L48 270 Z" fill="#070B1F" opacity="0.55" />
            <circle cx="310" cy="126" r="16" fill="#FFD31A" />
            <AnimatePresence initial={false}>
              {windows && (
                <motion.g key="win" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                  <rect x="48" y="258" width="320" height="12" fill="rgb(7 11 31 / 0.75)" />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <rect key={i} x={178 + i * 12} y="261" width="8" height="6" rx="1.5" fill={i === 0 ? "#3FD0FF" : "rgb(238 240 236 / 0.7)"} />
                  ))}
                  <rect x="72" y="98" width="120" height="76" rx="4" fill="rgb(238 240 236 / 0.92)" />
                  <rect x="72" y="98" width="120" height="12" rx="4" fill="#2440F0" />
                  <rect x="80" y="120" width="70" height="6" rx="3" fill="#C9CFDC" />
                  <rect x="80" y="132" width="96" height="6" rx="3" fill="#C9CFDC" />
                  <rect x="80" y="144" width="54" height="6" rx="3" fill="#C9CFDC" />
                </motion.g>
              )}
            </AnimatePresence>
            <rect x="48" y="78" width="320" height="192" rx="4" fill="#FFFFFF" opacity="0.05" />
          </motion.g>
        ) : (
          <motion.g key="monitor-ghost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <rect x="40" y="70" width="336" height="214" rx="10" {...ghost} />
            <path d="M208 284 V342 M172 352 H244" {...ghost} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Keyboard and mouse */}
      <AnimatePresence initial={false}>
        {keyboard ? (
          <motion.g key="kb" {...enter(0.05)}>
            <path d="M104 336 L334 336 L346 352 L92 352 Z" fill="#1C2130" />
            {[0, 1, 2].map((r) => (
              <path
                key={r}
                d={`M${110 - r * 4} ${340 + r * 4} L${328 + r * 4} ${340 + r * 4}`}
                stroke={line}
                strokeWidth="2.5"
                strokeDasharray="9 3"
                opacity={rgb ? 0.95 : 0.8}
              />
            ))}
            <ellipse cx="374" cy="346" rx="14" ry="7" fill="#1C2130" />
            <path d="M374 340 V346" stroke={rgb ? "#3FD0FF" : "#3A4150"} strokeWidth="2" strokeLinecap="round" />
          </motion.g>
        ) : (
          <motion.g key="kb-ghost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <path d="M104 336 L334 336 L346 352 L92 352 Z" {...ghost} />
            <ellipse cx="374" cy="346" rx="14" ry="7" {...ghost} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Headset on a stand */}
      <AnimatePresence initial={false}>
        {headset ? (
          <motion.g key="hs" {...enter(0.1)}>
            <ellipse cx="424" cy="350" rx="18" ry="4" fill="#1A1E29" />
            <rect x="421" y="262" width="6" height="88" rx="3" fill="#232836" />
            <path d="M402 286 C402 236 446 236 446 286" fill="none" stroke="#12151D" strokeWidth="8" strokeLinecap="round" />
            <rect x="394" y="280" width="16" height="32" rx="7" fill="#12151D" />
            <rect x="438" y="280" width="16" height="32" rx="7" fill="#12151D" />
            <rect x="396" y="286" width="3" height="20" rx="1.5" fill={rgb ? `url(#${id("bp-rgb")})` : "#3A4150"} />
            <rect x="449" y="286" width="3" height="20" rx="1.5" fill={rgb ? `url(#${id("bp-rgb")})` : "#3A4150"} />
          </motion.g>
        ) : (
          <motion.g key="hs-ghost" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <path d="M402 286 C402 236 446 236 446 286" {...ghost} />
            <path d="M424 262 V350" {...ghost} />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Tower */}
      <g>
        <AnimatePresence initial={false}>
          {wifi && (
            <motion.g key="wifi" {...enter()}>
              <path d="M478 124 L470 96 M566 124 L574 96" stroke={white ? "#C9CED8" : "#262B38"} strokeWidth="5" strokeLinecap="round" />
              {[14, 26, 38].map((r, i) => (
                <path
                  key={r}
                  d={`M${522 - r} ${100 - i * 2} A${r} ${r} 0 0 1 ${522 + r} ${100 - i * 2}`}
                  fill="none"
                  stroke="#3FD0FF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity={0.9 - i * 0.25}
                />
              ))}
            </motion.g>
          )}
        </AnimatePresence>

        <rect x="466" y="344" width="22" height="8" rx="3" fill="#05070F" />
        <rect x="556" y="344" width="22" height="8" rx="3" fill="#05070F" />
        <rect x="458" y="120" width="128" height="228" rx="12" fill={`url(#${id("bp-case")})`} />
        <rect x="470" y="132" width="104" height="204" rx="7" fill={`url(#${id("bp-glass")})`} />
        <circle cx="572" cy="126" r="2.5" fill={rgb ? "#3FD0FF" : "#9aa1ad"} />

        {[176, 234, 292].map((cy) => (
          <g key={cy}>
            {rgb && <circle cx="522" cy={cy} r="24" fill="none" stroke={`url(#${id("bp-rgb")})`} strokeWidth="6" filter={`url(#${id("bp-blur")})`} opacity="0.9" />}
            <circle cx="522" cy={cy} r="24" fill={white ? "#E6E9EF" : "#070912"} stroke={rgb ? `url(#${id("bp-rgb")})` : white ? "#9aa1ad" : "#3a4150"} strokeWidth="3.5" />
            <g
              className="fan-spin"
              style={{ animationDuration: reduced ? "0s" : `${spin}s`, transformOrigin: `522px ${cy}px` }}
            >
              {[0, 72, 144, 216, 288].map((a) => (
                <path
                  key={a}
                  d={`M522 ${cy} q10 -6 18 -2`}
                  stroke={white ? "#9AA1AD" : "#2A3150"}
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  transform={`rotate(${a} 522 ${cy})`}
                />
              ))}
              <circle cx="522" cy={cy} r="5" fill={rgb ? "#3FD0FF" : "#3A4150"} />
            </g>
          </g>
        ))}
        <rect x="470" y="132" width="104" height="204" rx="7" fill="#FFFFFF" opacity="0.05" />
      </g>
    </svg>
  );
}
