/**
 * Generates demonstration product renders (transparent SVG cut-outs) into
 * public/renders. Run with:  npm run renders
 *
 * These are art-directed placeholders that keep a consistent scale, light
 * direction and shadow across the catalogue. Replace them by adding `photos`
 * to a product in src/data/products.ts once real photography is available.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { products } from "../src/data/products.ts";
import type { Finish, RenderKind } from "../src/data/types.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "public", "renders");
mkdirSync(out, { recursive: true });

type Pal = { hi: string; mid: string; lo: string; edge: string; ink: string };
const finishes: Record<Finish, Pal> = {
  white: { hi: "#FFFFFF", mid: "#E8EBE7", lo: "#C3C8C3", edge: "#A9AFA9", ink: "#1C2233" },
  silver: { hi: "#F2F4F7", mid: "#C8CDD4", lo: "#8E959F", edge: "#767D88", ink: "#1C2233" },
  graphite: { hi: "#7A808A", mid: "#4A4F58", lo: "#2A2E35", edge: "#1C1F24", ink: "#E8EBF2" },
  black: { hi: "#43474F", mid: "#22252C", lo: "#0F1115", edge: "#07080A", ink: "#E8EBF2" },
};

type View = "front" | "detail" | "lit";
type Shape = { svg: string; floor: number; shadowW: number; detail: [number, number, number, number]; floating?: boolean };

function defs(p: Pal, accent: string, view: View) {
  const lit = view === "lit";
  const [x1, x2] = lit ? ["1", "0"] : ["0", "1"];
  return `<defs>
  <linearGradient id="body" x1="${x1}" y1="0" x2="${x2}" y2="0.25">
    <stop offset="0" stop-color="${lit ? p.mid : p.hi}"/>
    <stop offset="0.45" stop-color="${p.mid}"/>
    <stop offset="1" stop-color="${lit ? p.edge : p.lo}"/>
  </linearGradient>
  <linearGradient id="bodyV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${p.hi}"/>
    <stop offset="0.6" stop-color="${p.mid}"/>
    <stop offset="1" stop-color="${p.lo}"/>
  </linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="${lit ? 0.18 : 0.55}"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="rim" x1="${x1}" y1="0" x2="${x2}" y2="0">
    <stop offset="0.8" stop-color="${accent}" stop-opacity="0"/>
    <stop offset="1" stop-color="${accent}" stop-opacity="${lit ? 0.75 : 0}"/>
  </linearGradient>
  <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FAFBFC"/>
    <stop offset="0.35" stop-color="#9BA2AC"/>
    <stop offset="0.55" stop-color="#EEF0F3"/>
    <stop offset="1" stop-color="#5D636D"/>
  </linearGradient>
  <radialGradient id="glass" cx="0.38" cy="0.32" r="0.8">
    <stop offset="0" stop-color="#5B3F72"/>
    <stop offset="0.55" stop-color="#1F0E2C"/>
    <stop offset="1" stop-color="#0C0510"/>
  </radialGradient>
  <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#262A33"/>
    <stop offset="1" stop-color="#0A0C10"/>
  </linearGradient>
  <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3B0533"/>
    <stop offset="0.55" stop-color="${accent}"/>
    <stop offset="1" stop-color="#01953F"/>
  </linearGradient>
  <linearGradient id="dune" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3B0533"/>
    <stop offset="0.45" stop-color="${accent === "#01953F" ? "#FF8A3D" : "#DB349A"}"/>
    <stop offset="0.7" stop-color="#FFB35C"/>
    <stop offset="1" stop-color="#FFE7B0"/>
  </linearGradient>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="tight" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>`;
}

function shadow(s: Shape) {
  const y = s.floor;
  if (s.floating) {
    return `<ellipse cx="500" cy="${y + 70}" rx="${s.shadowW * 0.8}" ry="22" fill="#2A0524" opacity="0.16" filter="url(#soft)"/>`;
  }
  return `<ellipse cx="500" cy="${y + 6}" rx="${s.shadowW}" ry="34" fill="#2A0524" opacity="0.28" filter="url(#soft)"/>
<ellipse cx="500" cy="${y + 2}" rx="${s.shadowW * 0.86}" ry="9" fill="#0C0510" opacity="0.45" filter="url(#tight)"/>`;
}

function drumHoles(cx: number, cy: number) {
  let s = "";
  for (let r = 30; r <= 120; r += 30) {
    const n = Math.round((2 * Math.PI * r) / 26);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r;
      s += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r).toFixed(1)}" r="3.2" fill="#fff" opacity="0.12"/>`;
    }
  }
  return s;
}

function digits(x: number, y: number, text: string, color: string, size = 26) {
  return `<text x="${x}" y="${y}" font-family="'Archivo','Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${size}" fill="${color}" filter="url(#glow)" opacity="0.9">${text}</text>
<text x="${x}" y="${y}" font-family="'Archivo','Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${size}" fill="${color}">${text}</text>`;
}

const sheenStrip = (x: number, y: number, w: number, h: number, rx = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#sheen)"/>`;

function shape(kind: RenderKind, p: Pal, accent: string): Shape {
  switch (kind) {
    case "washer":
      return {
        floor: 905,
        shadowW: 270,
        detail: [290, 350, 420, 420],
        svg: `
<rect x="262" y="880" width="46" height="24" rx="5" fill="${p.edge}"/><rect x="692" y="880" width="46" height="24" rx="5" fill="${p.edge}"/>
<rect x="250" y="160" width="500" height="730" rx="30" fill="url(#body)"/>
<rect x="250" y="160" width="500" height="730" rx="30" fill="url(#rim)"/>
<rect x="250" y="160" width="500" height="120" rx="30" fill="url(#bodyV)" opacity="0.6"/>
<line x1="262" y1="282" x2="738" y2="282" stroke="${p.edge}" stroke-width="2" opacity="0.6"/>
<rect x="278" y="190" width="150" height="62" rx="8" fill="${p.lo}" opacity="0.55"/>
<rect x="286" y="198" width="134" height="10" rx="5" fill="${p.hi}" opacity="0.6"/>
<circle cx="490" cy="221" r="36" fill="url(#chrome)"/><circle cx="490" cy="221" r="24" fill="${p.mid}"/><rect x="487" y="194" width="6" height="18" rx="3" fill="${p.edge}"/>
<rect x="565" y="196" width="150" height="52" rx="8" fill="url(#dark)"/>
${digits(588, 232, "1:15", accent, 28)}<circle cx="690" cy="222" r="5" fill="${accent}"/>
<circle cx="500" cy="575" r="206" fill="${p.edge}" opacity="0.35"/>
<circle cx="500" cy="570" r="200" fill="url(#chrome)"/>
<circle cx="500" cy="570" r="176" fill="#151821"/>
<circle cx="500" cy="570" r="160" fill="url(#glass)"/>
${drumHoles(500, 570)}
<path d="M392 470 A150 150 0 0 1 560 430" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none" opacity="0.28"/>
<path d="M405 505 A120 120 0 0 1 455 462" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.35"/>
<rect x="688" y="530" width="18" height="84" rx="9" fill="${p.lo}"/>
${sheenStrip(272, 300, 46, 560, 20)}`,
      };
    case "dishwasher":
      return {
        floor: 905,
        shadowW: 270,
        detail: [240, 170, 420, 420],
        svg: `
<rect x="250" y="190" width="500" height="715" rx="22" fill="url(#body)"/>
<rect x="250" y="190" width="500" height="715" rx="22" fill="url(#rim)"/>
<rect x="250" y="190" width="500" height="78" rx="22" fill="url(#dark)"/>
<rect x="250" y="240" width="500" height="28" fill="url(#dark)"/>
${digits(300, 240, "3:20", accent, 26)}
${[0, 1, 2, 3, 4].map((i) => `<circle cx="${460 + i * 52}" cy="229" r="11" fill="#3A3F4A"/><circle cx="${460 + i * 52}" cy="229" r="4" fill="${i === 1 ? accent : "#6B7280"}"/>`).join("")}
<rect x="300" y="300" width="400" height="26" rx="13" fill="${p.lo}"/><rect x="300" y="300" width="400" height="10" rx="5" fill="${p.edge}" opacity="0.45"/>
<rect x="250" y="852" width="500" height="53" rx="6" fill="${p.edge}"/>
<rect x="270" y="360" width="460" height="470" rx="12" fill="none" stroke="${p.edge}" stroke-width="2" opacity="0.35"/>
${sheenStrip(272, 350, 44, 480, 20)}`,
      };
    case "fridge-sbs":
      return {
        floor: 922,
        shadowW: 330,
        detail: [250, 240, 420, 420],
        svg: `
<rect x="185" y="52" width="630" height="870" rx="26" fill="url(#body)"/>
<rect x="185" y="52" width="630" height="870" rx="26" fill="url(#rim)"/>
<rect x="185" y="52" width="630" height="46" rx="22" fill="${p.lo}" opacity="0.45"/>
<rect x="497" y="100" width="6" height="822" fill="${p.edge}"/>
<rect x="470" y="300" width="14" height="360" rx="7" fill="url(#chrome)"/>
<rect x="516" y="300" width="14" height="360" rx="7" fill="url(#chrome)"/>
<rect x="280" y="300" width="150" height="190" rx="14" fill="url(#dark)"/>
<rect x="300" y="380" width="110" height="94" rx="10" fill="#05070C"/>
<rect x="346" y="396" width="18" height="34" rx="6" fill="${p.mid}" opacity="0.5"/>
${digits(312, 352, "3°", accent, 30)}${digits(370, 352, "-18°", "#8FB4FF", 20)}
<rect x="185" y="880" width="630" height="42" rx="10" fill="${p.edge}" opacity="0.8"/>
${sheenStrip(210, 120, 60, 740, 24)}${sheenStrip(560, 120, 40, 740, 20)}`,
      };
    case "fridge-dd":
      return {
        floor: 922,
        shadowW: 240,
        detail: [270, 130, 420, 420],
        svg: `
<rect x="282" y="52" width="436" height="870" rx="24" fill="url(#body)"/>
<rect x="282" y="52" width="436" height="870" rx="24" fill="url(#rim)"/>
<rect x="282" y="328" width="436" height="7" fill="${p.edge}"/>
<rect x="306" y="190" width="14" height="120" rx="7" fill="url(#chrome)"/>
<rect x="306" y="352" width="14" height="210" rx="7" fill="url(#chrome)"/>
<rect x="560" y="370" width="120" height="54" rx="10" fill="url(#dark)"/>
${digits(578, 407, "4°C", accent, 26)}
<rect x="282" y="884" width="436" height="38" rx="10" fill="${p.edge}" opacity="0.8"/>
${sheenStrip(340, 80, 54, 790, 24)}`,
      };
    case "ac-split":
      return {
        floor: 640,
        shadowW: 380,
        floating: true,
        detail: [590, 360, 360, 360],
        svg: `
<path d="M90 420 Q90 380 130 380 L870 380 Q910 380 910 420 L910 560 Q910 625 840 625 L160 625 Q90 625 90 560 Z" fill="url(#bodyV)"/>
<path d="M90 420 Q90 380 130 380 L870 380 Q910 380 910 420 L910 560 Q910 625 840 625 L160 625 Q90 625 90 560 Z" fill="url(#rim)"/>
<rect x="110" y="392" width="780" height="6" rx="3" fill="#fff" opacity="0.6"/>
<path d="M120 568 L880 568 Q872 600 830 604 L170 604 Q128 600 120 568 Z" fill="url(#dark)"/>
<path d="M150 578 L850 578" stroke="${p.mid}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
<rect x="760" y="440" width="96" height="44" rx="8" fill="${p.lo}" opacity="0.28"/>
${digits(774, 472, "24°", accent, 26)}
<circle cx="742" cy="462" r="4" fill="${accent}"/>
${sheenStrip(120, 410, 760, 26, 13)}`,
      };
    case "ac-portable":
      return {
        floor: 905,
        shadowW: 200,
        detail: [320, 130, 380, 380],
        svg: `
<circle cx="380" cy="890" r="16" fill="#1A1D23"/><circle cx="620" cy="890" r="16" fill="#1A1D23"/>
<rect x="340" y="140" width="320" height="745" rx="42" fill="url(#body)"/>
<rect x="340" y="140" width="320" height="745" rx="42" fill="url(#rim)"/>
<rect x="362" y="160" width="276" height="54" rx="14" fill="url(#dark)"/>
${digits(386, 197, "22°", accent, 26)}
${[0, 1, 2].map((i) => `<circle cx="${520 + i * 34}" cy="187" r="8" fill="#3A3F4A"/>`).join("")}
<rect x="372" y="236" width="256" height="120" rx="14" fill="url(#dark)"/>
${[0, 1, 2, 3, 4].map((i) => `<rect x="384" y="${250 + i * 21}" width="232" height="8" rx="4" fill="${p.mid}" opacity="0.55"/>`).join("")}
${Array.from({ length: 16 }, (_, i) => `<rect x="380" y="${520 + i * 20}" width="240" height="7" rx="3.5" fill="${p.lo}" opacity="0.55"/>`).join("")}
${sheenStrip(356, 380, 30, 470, 15)}`,
      };
    case "laptop":
      return {
        floor: 690,
        shadowW: 420,
        detail: [470, 150, 400, 400],
        svg: `
<rect x="175" y="150" width="650" height="450" rx="20" fill="${p.lo}"/>
<rect x="180" y="155" width="640" height="440" rx="17" fill="#0C0E13"/>
<rect x="204" y="180" width="592" height="390" rx="4" fill="url(#screen)"/>
<path d="M204 470 C330 380 470 520 620 410 S760 340 796 360 L796 570 L204 570 Z" fill="#2A0524" opacity="0.55"/>
<path d="M204 520 C360 450 520 560 796 440 L796 570 L204 570 Z" fill="#2A0524" opacity="0.6"/>
<circle cx="640" cy="300" r="26" fill="#01953F"/>
<rect x="204" y="180" width="592" height="390" rx="4" fill="url(#sheen)" opacity="0.22"/>
<circle cx="500" cy="168" r="4" fill="#2B2F38"/>
<path d="M150 600 L850 600 L930 664 L70 664 Z" fill="url(#bodyV)"/>
<path d="M150 600 L850 600 L930 664 L70 664 Z" fill="url(#rim)"/>
${Array.from({ length: 4 }, (_, r) => `<path d="M${190 - r * 18} ${608 + r * 12} L${810 + r * 18} ${608 + r * 12}" stroke="${p.edge}" stroke-width="7" stroke-dasharray="34 6" opacity="0.5"/>`).join("")}
<path d="M420 656 L580 656 L584 662 L416 662 Z" fill="${p.edge}" opacity="0.5"/>
<rect x="64" y="664" width="872" height="20" rx="10" fill="${p.lo}"/>
<rect x="440" y="664" width="120" height="8" rx="4" fill="${p.edge}"/>`,
      };
    case "printer-laser":
      return {
        floor: 772,
        shadowW: 300,
        detail: [480, 230, 360, 360],
        svg: `
<path d="M340 360 L360 236 L650 236 L670 360 Z" fill="#FAFAF7"/>
<rect x="390" y="262" width="120" height="14" fill="${accent}"/>
${[0, 1, 2, 3].map((i) => `<rect x="${390 - i * 2}" y="${292 + i * 18}" width="${220 - i * 18}" height="7" fill="#C9CCD4"/>`).join("")}
<rect x="230" y="320" width="540" height="450" rx="30" fill="url(#body)"/>
<rect x="230" y="320" width="540" height="450" rx="30" fill="url(#rim)"/>
<path d="M290 340 L710 340 L690 380 L310 380 Z" fill="url(#dark)"/>
<rect x="580" y="410" width="160" height="70" rx="10" fill="url(#dark)"/>
${digits(598, 455, "Ready", accent, 22)}
<circle cx="720" cy="450" r="6" fill="#36D27A"/>
<rect x="260" y="620" width="480" height="8" rx="4" fill="${p.edge}" opacity="0.55"/>
<rect x="430" y="680" width="140" height="18" rx="9" fill="${p.lo}"/>
${sheenStrip(250, 400, 40, 340, 18)}`,
      };
    case "printer-ink":
      return {
        floor: 772,
        shadowW: 330,
        detail: [560, 380, 320, 320],
        svg: `
<rect x="330" y="230" width="340" height="200" fill="#FAFAF7" transform="rotate(-6 500 330)"/>
<rect x="190" y="395" width="620" height="375" rx="26" fill="url(#body)"/>
<rect x="190" y="395" width="620" height="375" rx="26" fill="url(#rim)"/>
<rect x="190" y="395" width="620" height="54" rx="26" fill="url(#bodyV)" opacity="0.8"/>
<line x1="200" y1="449" x2="800" y2="449" stroke="${p.edge}" stroke-width="3"/>
<rect x="300" y="600" width="400" height="34" rx="6" fill="url(#dark)"/>
<path d="M320 612 L680 612 L700 660 L300 660 Z" fill="#FAFAF7"/>
<rect x="360" y="628" width="90" height="8" fill="${accent}"/>
${["#00A3E0", "#E6007E", "#01953F", "#1B1D22"].map((c, i) => `<rect x="${640 + i * 34}" y="${480 + (i % 2) * 0}" width="24" height="80" rx="6" fill="#0D0F14" opacity="0.4"/><rect x="${642 + i * 34}" y="${500}" width="20" height="58" rx="5" fill="${c}"/>`).join("")}
<rect x="240" y="478" width="130" height="40" rx="8" fill="url(#dark)"/>
<circle cx="262" cy="498" r="6" fill="${accent}"/>
${sheenStrip(206, 470, 30, 260, 15)}`,
      };
    case "airfryer":
      return {
        floor: 872,
        shadowW: 200,
        detail: [320, 290, 360, 360],
        svg: `
<path d="M360 300 Q360 250 420 250 L580 250 Q640 250 640 300 L668 820 Q670 872 618 872 L382 872 Q330 872 332 820 Z" fill="url(#body)"/>
<path d="M360 300 Q360 250 420 250 L580 250 Q640 250 640 300 L668 820 Q670 872 618 872 L382 872 Q330 872 332 820 Z" fill="url(#rim)"/>
<rect x="390" y="290" width="220" height="190" rx="28" fill="url(#dark)"/>
<circle cx="500" cy="380" r="56" fill="none" stroke="${accent}" stroke-width="5" stroke-dasharray="250 400" opacity="0.9"/>
${digits(466, 392, "200°", accent, 26)}
<path d="M340 560 L660 560" stroke="${p.edge}" stroke-width="5"/>
<rect x="436" y="610" width="128" height="92" rx="18" fill="url(#dark)"/>
<rect x="452" y="628" width="96" height="10" rx="5" fill="#fff" opacity="0.15"/>
${sheenStrip(366, 300, 34, 540, 17)}`,
      };
    case "blender":
      return {
        floor: 885,
        shadowW: 170,
        detail: [360, 560, 320, 320],
        svg: `
<path d="M380 700 L620 700 L650 860 Q652 885 625 885 L375 885 Q348 885 350 860 Z" fill="url(#body)"/>
<path d="M380 700 L620 700 L650 860 Q652 885 625 885 L375 885 Q348 885 350 860 Z" fill="url(#rim)"/>
<circle cx="500" cy="800" r="40" fill="url(#chrome)"/><circle cx="500" cy="800" r="27" fill="${p.mid}"/><rect x="497" y="776" width="6" height="18" rx="3" fill="${accent}"/>
<path d="M398 700 L362 262 L640 262 L602 700 Z" fill="#DDE8F5" opacity="0.38"/>
<path d="M393 640 L378 470 L622 470 L607 640 Z" fill="#FFB21A" opacity="0.85"/>
<path d="M398 700 L362 262 L640 262 L602 700 Z" fill="none" stroke="#fff" stroke-width="5" opacity="0.7"/>
<path d="M395 290 L425 660" stroke="#fff" stroke-width="12" opacity="0.45" stroke-linecap="round"/>
${[0, 1, 2, 3].map((i) => `<line x1="590" y1="${340 + i * 70}" x2="612" y2="${340 + i * 70}" stroke="#fff" stroke-width="3" opacity="0.8"/>`).join("")}
<path d="M640 330 Q710 330 710 420 L710 520 Q710 600 616 600" stroke="#DDE8F5" stroke-width="22" fill="none" opacity="0.5"/>
<rect x="350" y="232" width="300" height="40" rx="12" fill="url(#dark)"/>
<rect x="470" y="210" width="60" height="26" rx="8" fill="url(#dark)"/>
<path d="M455 672 L545 672" stroke="url(#chrome)" stroke-width="8" stroke-linecap="round"/>`,
      };
    case "kettle":
      return {
        floor: 892,
        shadowW: 190,
        detail: [520, 340, 320, 320],
        svg: `
<ellipse cx="500" cy="872" rx="170" ry="22" fill="#15171C"/>
<path d="M392 360 Q390 330 420 330 L580 330 Q610 330 608 360 L668 820 Q672 862 628 862 L372 862 Q328 862 332 820 Z" fill="url(#body)"/>
<path d="M392 360 Q390 330 420 330 L580 330 Q610 330 608 360 L668 820 Q672 862 628 862 L372 862 Q328 862 332 820 Z" fill="url(#rim)"/>
<path d="M392 380 Q330 380 300 330 L270 300 Q300 360 340 420 Z" fill="url(#bodyV)"/>
<path d="M604 380 Q760 380 760 560 Q760 700 652 740" stroke="#1C1F25" stroke-width="40" fill="none" stroke-linecap="round"/>
<ellipse cx="500" cy="334" rx="96" ry="16" fill="${p.lo}"/>
<rect x="476" y="300" width="48" height="30" rx="10" fill="#1C1F25"/>
<rect x="420" y="480" width="22" height="300" rx="11" fill="#0F1A3A" opacity="0.65"/>
<rect x="424" y="620" width="14" height="156" rx="7" fill="${accent}" opacity="0.85"/>
${sheenStrip(468, 380, 46, 460, 23)}`,
      };
    case "microwave":
      return {
        floor: 772,
        shadowW: 340,
        detail: [600, 330, 300, 300],
        svg: `
<rect x="160" y="320" width="680" height="450" rx="26" fill="url(#body)"/>
<rect x="160" y="320" width="680" height="450" rx="26" fill="url(#rim)"/>
<rect x="188" y="350" width="460" height="390" rx="14" fill="url(#glass)"/>
<rect x="208" y="370" width="420" height="350" rx="8" fill="none" stroke="#fff" stroke-width="2" opacity="0.08"/>
<path d="M220 380 L420 380 L280 700 L220 700 Z" fill="#fff" opacity="0.06"/>
<ellipse cx="418" cy="690" rx="150" ry="16" fill="#01953F" opacity="0.12"/>
<rect x="672" y="352" width="144" height="58" rx="8" fill="url(#dark)"/>
${digits(694, 392, "0:30", accent, 28)}
${Array.from({ length: 9 }, (_, i) => `<rect x="${682 + (i % 3) * 44}" y="${436 + Math.floor(i / 3) * 40}" width="36" height="28" rx="6" fill="${p.lo}" opacity="0.55"/>`).join("")}
<circle cx="744" cy="670" r="38" fill="url(#chrome)"/><circle cx="744" cy="670" r="26" fill="${p.mid}"/>
${sheenStrip(180, 340, 26, 400, 13)}`,
      };
    case "iron":
      return {
        floor: 772,
        shadowW: 300,
        detail: [200, 520, 360, 360],
        svg: `
<path d="M190 770 L780 770 Q812 770 812 738 L812 726 L320 726 Q240 730 190 770 Z" fill="url(#chrome)"/>
<path d="M300 726 C300 640 400 560 540 560 L770 560 Q812 560 812 602 L812 726 Z" fill="url(#body)"/>
<path d="M300 726 C300 640 400 560 540 560 L770 560 Q812 560 812 602 L812 726 Z" fill="url(#rim)"/>
<path d="M360 700 C370 650 430 610 520 606 L600 606 L600 700 Z" fill="${accent}" opacity="0.35"/>
<path d="M470 560 L500 420 Q506 396 532 396 L760 396 Q796 396 796 432 L796 560" stroke="url(#bodyV)" stroke-width="48" fill="none" stroke-linejoin="round"/>
<path d="M470 560 L500 420 Q506 396 532 396 L760 396 Q796 396 796 432 L796 560" stroke="${p.edge}" stroke-width="2" fill="none" opacity="0.5"/>
<rect x="540" y="380" width="90" height="30" rx="10" fill="${accent}"/>
<circle cx="700" cy="660" r="34" fill="url(#chrome)"/><circle cx="700" cy="660" r="22" fill="${p.mid}"/>
<circle cx="300" cy="755" r="5" fill="#fff" opacity="0.6"/><circle cx="350" cy="755" r="5" fill="#fff" opacity="0.6"/>`,
      };
    case "coffee":
      return {
        floor: 872,
        shadowW: 220,
        detail: [380, 380, 320, 320],
        svg: `
<rect x="300" y="226" width="400" height="646" rx="28" fill="url(#body)"/>
<rect x="300" y="226" width="400" height="646" rx="28" fill="url(#rim)"/>
<rect x="300" y="226" width="400" height="36" rx="18" fill="url(#chrome)"/>
<rect x="340" y="300" width="320" height="56" rx="12" fill="url(#dark)"/>
${[0, 1, 2].map((i) => `<circle cx="${380 + i * 44}" cy="328" r="10" fill="${i === 0 ? accent : "#3A3F4A"}"/>`).join("")}
<rect x="440" y="420" width="120" height="44" rx="10" fill="url(#chrome)"/>
<rect x="450" y="462" width="100" height="26" rx="6" fill="#1A1D23"/>
<rect x="250" y="466" width="210" height="22" rx="11" fill="#1A1D23"/>
<path d="M470 488 L476 560 M530 488 L524 560" stroke="#4A2C1A" stroke-width="4" opacity="0.7"/>
<path d="M440 590 L560 590 L548 680 Q546 700 526 700 L474 700 Q454 700 452 680 Z" fill="#FAFAF7"/>
<path d="M560 610 Q600 612 598 640 Q596 666 556 664" stroke="#FAFAF7" stroke-width="10" fill="none"/>
<rect x="340" y="702" width="320" height="40" rx="8" fill="url(#chrome)"/>
${Array.from({ length: 10 }, (_, i) => `<rect x="${356 + i * 30}" y="712" width="16" height="20" rx="3" fill="${p.edge}" opacity="0.6"/>`).join("")}
<path d="M668 380 L668 600 Q668 640 640 650" stroke="url(#chrome)" stroke-width="10" fill="none" stroke-linecap="round"/>
<circle cx="640" cy="420" r="24" fill="url(#chrome)"/>
${sheenStrip(318, 380, 30, 440, 15)}`,
      };
    case "desktop":
      return {
        floor: 792,
        shadowW: 260,
        detail: [460, 140, 400, 400],
        svg: `
<path d="M470 600 L530 600 L548 768 L452 768 Z" fill="url(#bodyV)"/>
<rect x="340" y="760" width="320" height="32" rx="14" fill="url(#body)"/>
<rect x="160" y="140" width="680" height="470" rx="18" fill="${p.lo}"/>
<rect x="166" y="146" width="668" height="400" rx="14" fill="#0C0510"/>
<rect x="186" y="166" width="628" height="362" rx="3" fill="url(#screen)"/>
<path d="M186 440 C320 360 460 500 620 390 S780 330 814 350 L814 528 L186 528 Z" fill="#2A0524" opacity="0.5"/>
<circle cx="660" cy="270" r="28" fill="#01953F"/>
<rect x="166" y="546" width="668" height="64" rx="0" fill="url(#body)"/>
<rect x="166" y="546" width="668" height="64" fill="url(#rim)"/>
<rect x="470" y="570" width="60" height="6" rx="3" fill="${p.edge}"/>
<rect x="186" y="166" width="628" height="362" fill="url(#sheen)" opacity="0.18"/>`,
      };
    case "server-tower":
      return {
        floor: 885,
        shadowW: 200,
        detail: [320, 130, 380, 380],
        svg: `
<rect x="338" y="132" width="324" height="752" rx="16" fill="url(#body)"/>
<rect x="338" y="132" width="324" height="752" rx="16" fill="url(#rim)"/>
<rect x="362" y="160" width="276" height="40" rx="6" fill="url(#dark)"/>
<circle cx="610" cy="180" r="10" fill="${accent}"/>
${[0, 1, 2, 3].map((i) => `<rect x="362" y="${220 + i * 58}" width="276" height="48" rx="6" fill="url(#dark)"/><rect x="376" y="${238 + i * 58}" width="150" height="10" rx="5" fill="${p.mid}" opacity="0.5"/><circle cx="600" cy="${244 + i * 58}" r="5" fill="#3DCB73"/><circle cx="618" cy="${244 + i * 58}" r="5" fill="${i === 2 ? "#F2A541" : "#3DCB73"}"/>`).join("")}
${Array.from({ length: 13 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<circle cx="${388 + c * 28}" cy="${490 + r * 28}" r="7" fill="#0C0510" opacity="0.55"/>`).join("")).join("")}
${sheenStrip(350, 470, 24, 380, 12)}`,
      };
    case "server-rack":
      return {
        floor: 560,
        shadowW: 430,
        detail: [60, 380, 420, 420],
        svg: `
<path d="M90 395 L910 395 L945 440 L55 440 Z" fill="url(#bodyV)"/>
<rect x="55" y="440" width="890" height="118" rx="6" fill="url(#body)"/>
<rect x="55" y="440" width="890" height="118" rx="6" fill="url(#rim)"/>
<rect x="30" y="444" width="34" height="110" rx="5" fill="${p.lo}"/><rect x="936" y="444" width="34" height="110" rx="5" fill="${p.lo}"/>
${Array.from({ length: 8 }, (_, i) => `<rect x="${90 + i * 56}" y="458" width="48" height="82" rx="4" fill="url(#dark)"/><rect x="${98 + i * 56}" y="466" width="32" height="6" rx="3" fill="${p.mid}" opacity="0.6"/><circle cx="${126 + i * 56}" cy="528" r="4" fill="#3DCB73"/>`).join("")}
${Array.from({ length: 4 }, (_, r) => Array.from({ length: 22 }, (_, c) => `<rect x="${560 + c * 15}" y="${464 + r * 18}" width="9" height="9" rx="2" fill="#0C0510" opacity="0.5"/>`).join("")).join("")}
<circle cx="900" cy="499" r="9" fill="${accent}"/>`,
      };
    case "receipt-printer":
      return {
        floor: 762,
        shadowW: 200,
        detail: [330, 240, 360, 360],
        svg: `
<path d="M405 470 L415 236 L585 236 L595 470 Z" fill="#FFFFFF"/>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${430}" y="${262 + i * 26}" width="${i % 3 === 0 ? 140 : 100 - (i % 2) * 20}" height="7" fill="${i === 0 ? "#2E0A28" : "#B9AEB6"}"/>`).join("")}
<rect x="330" y="430" width="340" height="332" rx="34" fill="url(#body)"/>
<rect x="330" y="430" width="340" height="332" rx="34" fill="url(#rim)"/>
<path d="M330 500 Q500 450 670 500" stroke="${p.edge}" stroke-width="4" fill="none" opacity="0.6"/>
<rect x="390" y="462" width="220" height="12" rx="6" fill="#0C0510"/>
<rect x="560" y="660" width="70" height="40" rx="10" fill="${p.lo}"/>
<circle cx="380" cy="680" r="8" fill="${accent}"/>
${sheenStrip(344, 520, 26, 220, 13)}`,
      };
    case "scanner":
      return {
        floor: 830,
        shadowW: 140,
        detail: [300, 300, 380, 380],
        svg: `
<path d="M470 470 L560 470 Q580 470 582 492 L600 790 Q602 830 562 830 L520 830 Q482 830 480 792 Z" fill="url(#body)"/>
<path d="M470 470 L560 470 Q580 470 582 492 L600 790 Q602 830 562 830 L520 830 Q482 830 480 792 Z" fill="url(#rim)"/>
<path d="M300 380 Q300 336 344 332 L640 314 Q684 312 688 356 L694 430 Q698 474 654 478 L352 494 Q308 496 304 452 Z" fill="url(#body)"/>
<path d="M300 380 Q300 336 344 332 L640 314 Q684 312 688 356 L694 430 Q698 474 654 478 L352 494 Q308 496 304 452 Z" fill="url(#rim)"/>
<path d="M304 352 L326 340 L340 486 L314 494 Z" fill="#C0122E"/>
<path d="M300 390 L120 300 L120 520 Z" fill="#FF2D55" opacity="0.12"/>
<path d="M454 492 Q440 560 470 600" stroke="${p.lo}" stroke-width="22" fill="none" stroke-linecap="round"/>
<circle cx="610" cy="360" r="8" fill="#3DCB73"/>
${sheenStrip(360, 336, 260, 16, 8)}`,
      };
    case "pos-terminal":
      return {
        floor: 812,
        shadowW: 230,
        detail: [260, 160, 420, 420],
        svg: `
<path d="M470 520 L530 520 L556 720 L444 720 Z" fill="url(#bodyV)"/>
<rect x="320" y="712" width="360" height="100" rx="20" fill="url(#body)"/>
<rect x="320" y="712" width="360" height="100" rx="20" fill="url(#rim)"/>
<rect x="356" y="760" width="40" height="14" rx="3" fill="#0C0510"/><rect x="408" y="760" width="40" height="14" rx="3" fill="#0C0510"/>
<rect x="250" y="160" width="500" height="380" rx="22" fill="${p.lo}"/>
<rect x="262" y="172" width="476" height="356" rx="14" fill="#0C0510"/>
<rect x="282" y="192" width="436" height="316" rx="4" fill="#FCF9FB"/>
<rect x="282" y="192" width="436" height="40" fill="#8A2574"/>
${Array.from({ length: 9 }, (_, i) => `<rect x="${298 + (i % 3) * 92}" y="${248 + Math.floor(i / 3) * 80}" width="80" height="68" rx="8" fill="${["#F4EAF1", "#FBE3F0", "#E6D3E1"][i % 3]}"/>`).join("")}
<rect x="586" y="248" width="116" height="200" rx="8" fill="#F4EAF1"/>
<rect x="586" y="460" width="116" height="36" rx="8" fill="#01953F"/>
${digits(600, 220, "POS", "#FFFFFF", 22)}
<rect x="282" y="192" width="436" height="316" fill="url(#sheen)" opacity="0.15"/>`,
      };
    case "router":
      return {
        floor: 690,
        shadowW: 300,
        detail: [200, 220, 380, 380],
        svg: `
${[280, 420, 580, 720].map((x, i) => `<rect x="${x - 14}" y="${250 + (i % 2) * 30}" width="28" height="${300 - (i % 2) * 30}" rx="14" fill="url(#bodyV)" transform="rotate(${[-8, -3, 3, 8][i]} ${x} 560)"/>`).join("")}
<path d="M262 520 L738 520 L775 566 L225 566 Z" fill="url(#bodyV)"/>
<rect x="225" y="566" width="550" height="122" rx="18" fill="url(#body)"/>
<rect x="225" y="566" width="550" height="122" rx="18" fill="url(#rim)"/>
${Array.from({ length: 6 }, (_, i) => `<circle cx="${300 + i * 48}" cy="626" r="6" fill="${i < 5 ? "#3DCB73" : accent}"/>`).join("")}
<path d="M560 616 Q600 596 640 616 M575 632 Q600 620 625 632" stroke="${p.mid}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>
${sheenStrip(240, 574, 520, 12, 6)}`,
      };
    case "switch":
      return {
        floor: 560,
        shadowW: 430,
        detail: [100, 390, 420, 420],
        svg: `
<path d="M95 410 L905 410 L935 450 L65 450 Z" fill="url(#bodyV)"/>
<rect x="65" y="450" width="870" height="108" rx="6" fill="url(#body)"/>
<rect x="65" y="450" width="870" height="108" rx="6" fill="url(#rim)"/>
<rect x="40" y="454" width="32" height="100" rx="5" fill="${p.lo}"/><rect x="928" y="454" width="32" height="100" rx="5" fill="${p.lo}"/>
${Array.from({ length: 24 }, (_, i) => { const c = i % 12, r = Math.floor(i / 12); const x = 120 + c * 50 + Math.floor(c / 6) * 20; const y = 466 + r * 44; return `<rect x="${x}" y="${y}" width="40" height="34" rx="3" fill="#0C0510"/><rect x="${x + 8}" y="${y + 20}" width="24" height="10" fill="#2A2530"/><circle cx="${x + 34}" cy="${y + 6}" r="3" fill="${(i * 7) % 5 ? "#3DCB73" : "#F2A541"}"/>`; }).join("")}
<rect x="790" y="476" width="110" height="20" rx="4" fill="${p.mid}" opacity="0.6"/>
<circle cx="880" cy="530" r="7" fill="${accent}"/>`,
      };
    case "access-point":
      return {
        floor: 600,
        shadowW: 300,
        floating: true,
        detail: [300, 380, 400, 400],
        svg: `
<ellipse cx="500" cy="540" rx="290" ry="74" fill="${p.lo}"/>
<rect x="210" y="500" width="580" height="40" fill="${p.lo}"/>
<ellipse cx="500" cy="500" rx="290" ry="74" fill="url(#body)"/>
<ellipse cx="500" cy="500" rx="290" ry="74" fill="url(#rim)"/>
<ellipse cx="500" cy="500" rx="56" ry="15" fill="none" stroke="${accent}" stroke-width="7" opacity="0.9"/>
<ellipse cx="500" cy="500" rx="56" ry="15" fill="none" stroke="${accent}" stroke-width="16" opacity="0.15"/>
<ellipse cx="430" cy="474" rx="170" ry="22" fill="#fff" opacity="0.5"/>`,
      };
    case "tv":
      return {
        floor: 742,
        shadowW: 330,
        detail: [560, 160, 380, 380],
        svg: `
<path d="M260 680 L230 742 L290 742 L300 680 Z" fill="${p.lo}"/><path d="M740 680 L770 742 L710 742 L700 680 Z" fill="${p.lo}"/>
<rect x="55" y="160" width="890" height="525" rx="10" fill="${p.edge}"/>
<rect x="62" y="167" width="876" height="511" rx="6" fill="#06070A"/>
<rect x="70" y="175" width="860" height="495" fill="url(#dune)"/>
<circle cx="640" cy="420" r="46" fill="#FFF1C9" opacity="0.95"/>
<path d="M70 520 C230 440 380 470 520 520 S800 560 930 470 L930 670 L70 670 Z" fill="#C46A2F" opacity="0.9"/>
<path d="M70 590 C260 520 420 600 600 560 S850 520 930 580 L930 670 L70 670 Z" fill="#7A3A1E"/>
<path d="M70 640 C300 610 600 660 930 620 L930 670 L70 670 Z" fill="#3D1C12"/>
<path d="M70 175 L520 175 L300 670 L70 670 Z" fill="#fff" opacity="0.05"/>
<rect x="470" y="680" width="60" height="5" rx="2" fill="${accent}" opacity="0.8"/>`,
      };
  }
}

function svgFor(kind: RenderKind, finish: Finish, accent: string, view: View) {
  const p = finishes[finish];
  const s = shape(kind, p, accent);
  const vb = view === "detail" ? s.detail.join(" ") : "0 0 1000 1000";
  const tone = view === "lit" ? `<g style="mix-blend-mode:multiply" opacity="0.18"><rect width="1000" height="1000" fill="#2A0524"/></g>` : "";
  void tone;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="1000" height="1000" role="img">
${defs(p, accent, view)}
${view === "detail" ? "" : shadow(s)}
<g>${s.svg}</g>
</svg>
`;
}

let count = 0;
for (const product of products) {
  const { kind, finish, accent } = product.render;
  for (const view of ["front", "detail", "lit"] as View[]) {
    writeFileSync(join(out, `${product.slug}-${view}.svg`), svgFor(kind, finish, accent, view));
    count++;
  }
}
console.log(`Generated ${count} renders in public/renders`);
