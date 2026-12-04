"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/hooks/useMediaQuery";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Entrance graphic for "Assemble your PC": the case draws itself, then each
 * part drops into place in build order, the lighting switches on, and a
 * compatibility badge confirms the build. Fans keep spinning afterwards.
 */
export function AssembleHero({ labels, checked }: { labels: { cpu: string; ram: string; gpu: string; psu: string; cooling: string }; checked: string }) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const id = (n: string) => `${n}-${uid}`;

  // Each part: where it flies in from and when it lands.
  // Always animate *to* the assembled state, so the scene is complete even
  // when the server rendered the hidden start and motion is reduced.
  const part = (delay: number, from: { x?: number; y?: number; scale?: number } = { y: -60 }) => ({
    initial: { opacity: 0, x: from.x ?? 0, y: from.y ?? 0, scale: from.scale ?? 1 },
    animate: { opacity: 1, x: 0, y: 0, scale: 1 },
    transition: reduced ? { duration: 0 } : { duration: 0.75, delay, ease: EASE },
  });
  const fade = (delay: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: reduced ? { duration: 0 } : { duration: 0.6, delay },
  });

  const LIGHT_ON = 3.3;

  return (
    <svg viewBox="0 0 520 540" style={{ direction: "ltr" }} className="h-auto w-full" role="img" aria-label="A PC being assembled part by part">
      <defs>
        <linearGradient id={id("rgb")} x1="0" x2="1">
          <stop offset="0" stopColor="#2440F0" />
          <stop offset="0.5" stopColor="#3FD0FF" />
          <stop offset="1" stopColor="#FFD31A" />
        </linearGradient>
        <linearGradient id={id("rgbv")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3FD0FF" />
          <stop offset="1" stopColor="#2440F0" />
        </linearGradient>
        <radialGradient id={id("glass")} cx="0.35" cy="0.3" r="1">
          <stop offset="0" stopColor="#16204D" />
          <stop offset="1" stopColor="#070B1F" />
        </radialGradient>
        <radialGradient id={id("glow")}>
          <stop offset="0" stopColor="#2440F0" stopOpacity="0.6" />
          <stop offset="1" stopColor="#2440F0" stopOpacity="0" />
        </radialGradient>
        <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Room glow switches on with the lighting */}
      <motion.ellipse cx="250" cy="280" rx="260" ry="250" fill={`url(#${id("glow")})`} {...fade(LIGHT_ON)} />

      {/* Case outline draws itself */}
      <motion.rect
        x="70"
        y="40"
        width="360"
        height="470"
        rx="22"
        fill="#0B0F22"
        stroke="#2A3360"
        strokeWidth="3"
        initial={{ pathLength: 0, fillOpacity: 0 }}
        animate={{ pathLength: 1, fillOpacity: 1 }}
        transition={reduced ? { duration: 0 } : { pathLength: { duration: 1.1, ease: "easeInOut" }, fillOpacity: { duration: 0.6, delay: 0.7 } }}
      />
      <motion.rect x="88" y="58" width="324" height="434" rx="12" fill={`url(#${id("glass")})`} {...fade(0.8)} />

      {/* Motherboard */}
      <motion.g {...part(1.0, { x: -40, y: 0 })}>
        <rect x="108" y="78" width="222" height="290" rx="8" fill="#141B38" stroke="#24305F" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M120 ${300 + i * 12} H${210 + i * 18}`} stroke="#2A3672" strokeWidth="2" />
        ))}
        <rect x="128" y="210" width="88" height="12" rx="3" fill="#1E2A5C" />
      </motion.g>

      {/* Processor drops into its socket, cooler on top */}
      <motion.g {...part(1.35, { y: -90 })}>
        <rect x="152" y="104" width="76" height="76" rx="6" fill="#C9CFDC" />
        <rect x="166" y="118" width="48" height="48" rx="3" fill="#E9ECF2" />
      </motion.g>
      <motion.g {...part(1.6, { y: -110 })}>
        <rect x="140" y="92" width="100" height="100" rx="14" fill="#1A2140" stroke="#2E3A70" />
        <circle cx="190" cy="142" r="34" fill="#070912" stroke={`url(#${id("rgb")})`} strokeWidth="4" />
        <g className="fan-spin" style={{ animationDuration: "1.6s", transformOrigin: "190px 142px" }}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} d="M190 142 q14 -8 26 -3" stroke="#2A3150" strokeWidth="8" strokeLinecap="round" fill="none" transform={`rotate(${a} 190 142)`} />
          ))}
          <circle cx="190" cy="142" r="6" fill="#3FD0FF" />
        </g>
      </motion.g>

      {/* Memory sticks slide down */}
      {[0, 1].map((i) => (
        <motion.g key={i} {...part(1.9 + i * 0.12, { y: -80 })}>
          <rect x={258 + i * 18} y="92" width="11" height="128" rx="2" fill="#1C2450" />
          <rect x={258 + i * 18} y="92" width="11" height="10" rx="2" fill={`url(#${id("rgbv")})`} />
        </motion.g>
      ))}

      {/* Storage */}
      <motion.rect x="132" y="212" width="80" height="8" rx="2" fill="#3FD0FF" {...part(2.15, { x: -30, y: 0 })} />

      {/* Graphics card slides in from the side */}
      <motion.g {...part(2.3, { x: 160, y: 0 })}>
        <rect x="108" y="250" width="270" height="62" rx="8" fill="#0D1126" stroke="#2A3360" />
        <rect x="108" y="304" width="270" height="8" rx="3" fill={`url(#${id("rgb")})`} />
        {[160, 252].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="281" r="24" fill="#070912" stroke="#2A3360" strokeWidth="2" />
            <g className="fan-spin" style={{ animationDuration: "1.2s", transformOrigin: `${cx}px 281px` }}>
              {[0, 90, 180, 270].map((a) => (
                <path key={a} d={`M${cx} 281 q10 -6 18 -2`} stroke="#2A3150" strokeWidth="6" strokeLinecap="round" fill="none" transform={`rotate(${a} ${cx} 281)`} />
              ))}
            </g>
          </g>
        ))}
        <text x="330" y="287" fill="#9AA6D6" fontSize="13" fontWeight="700" fontFamily="system-ui, sans-serif">RTX</text>
      </motion.g>

      {/* Power supply rises from below */}
      <motion.g {...part(2.6, { y: 70 })}>
        <rect x="100" y="400" width="210" height="76" rx="8" fill="#10152E" stroke="#24305F" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${118 + i * 20} 414 V462`} stroke="#1C2550" strokeWidth="6" strokeLinecap="round" />
        ))}
      </motion.g>

      {/* Front fans fly in */}
      {[120, 230, 340].map((cy, i) => (
        <motion.g key={cy} {...part(2.8 + i * 0.12, { x: 80, y: 0, scale: 0.6 })}>
          <circle cx="388" cy={cy} r="38" fill="#070912" stroke="#2A3360" strokeWidth="2" />
          <motion.circle
            cx="388"
            cy={cy}
            r="38"
            fill="none"
            stroke={`url(#${id("rgb")})`}
            strokeWidth="7"
            filter={`url(#${id("blur")})`}
            {...fade(LIGHT_ON)}
          />
          <motion.circle cx="388" cy={cy} r="38" fill="none" stroke={`url(#${id("rgb")})`} strokeWidth="4" {...fade(LIGHT_ON)} />
          <g className="fan-spin" style={{ animationDuration: "1.4s", transformOrigin: `388px ${cy}px` }}>
            {[0, 72, 144, 216, 288].map((a) => (
              <path key={a} d={`M388 ${cy} q15 -8 28 -3`} stroke="#2A3150" strokeWidth="9" strokeLinecap="round" fill="none" transform={`rotate(${a} 388 ${cy})`} />
            ))}
            <circle cx="388" cy={cy} r="7" fill="#3FD0FF" />
          </g>
        </motion.g>
      ))}

      {/* Glass reflection */}
      <motion.path
        d="M100 70 L190 70 L110 480 L100 480 Z"
        fill="#FFFFFF"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.05 }}
        transition={reduced ? { duration: 0 } : { duration: 0.6, delay: 1 }}
      />

      {/* Part labels */}
      {(
        [
          { x: 20, y: 112, to: [152, 130], text: labels.cooling, d: 3.6 },
          { x: 20, y: 196, to: [258, 160], text: labels.ram, d: 3.75 },
          { x: 20, y: 300, to: [108, 281], text: labels.gpu, d: 3.9 },
          { x: 20, y: 452, to: [100, 438], text: labels.psu, d: 4.05 },
        ] as const
      ).map((l) => (
        <motion.g
          key={l.text}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.5, delay: l.d }}
        >
          <path d={`M${l.x + 72} ${l.y} L${l.to[0]} ${l.to[1]}`} stroke="#FFD31A" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.8" />
          <rect x={l.x - 8} y={l.y - 14} width="84" height="26" rx="13" fill="#FFD31A" />
          <text x={l.x + 34} y={l.y + 4} textAnchor="middle" fill="#0E1430" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">
            {l.text}
          </text>
        </motion.g>
      ))}

      {/* Compatibility badge */}
      <motion.g
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.6, delay: 4.3, type: "spring", bounce: 0.45 }}
        style={{ transformOrigin: "330px 515px" }}
      >
        <rect x="220" y="496" width="220" height="38" rx="19" fill="#123B2A" stroke="#2FBF71" />
        <circle cx="242" cy="515" r="10" fill="#2FBF71" />
        <path d="M237 515 l4 4 l7 -8" stroke="#06140D" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="260" y="520" textAnchor="start" style={{ direction: "ltr", unicodeBidi: "plaintext" }} fill="#B9F5D2" fontSize="13" fontWeight="700" fontFamily="system-ui, sans-serif">
          {checked}
        </text>
      </motion.g>
    </svg>
  );
}
