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
    <stop offset="0" stop-color="#3F4F8F"/>
    <stop offset="0.55" stop-color="#0E1430"/>
    <stop offset="1" stop-color="#05070F"/>
  </radialGradient>
  <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#262A33"/>
    <stop offset="1" stop-color="#0A0C10"/>
  </linearGradient>
  <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#0e1430"/>
    <stop offset="0.55" stop-color="${accent}"/>
    <stop offset="1" stop-color="#ffd31a"/>
  </linearGradient>
  <linearGradient id="dune" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0e1430"/>
    <stop offset="0.45" stop-color="${accent.toLowerCase() === "#ffd31a" ? "#FF8A3D" : "#ffd31a"}"/>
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
    return `<ellipse cx="500" cy="${y + 70}" rx="${s.shadowW * 0.8}" ry="22" fill="#070b1f" opacity="0.16" filter="url(#soft)"/>`;
  }
  return `<ellipse cx="500" cy="${y + 6}" rx="${s.shadowW}" ry="34" fill="#070b1f" opacity="0.28" filter="url(#soft)"/>
<ellipse cx="500" cy="${y + 2}" rx="${s.shadowW * 0.86}" ry="9" fill="#05070F" opacity="0.45" filter="url(#tight)"/>`;
}

function digits(x: number, y: number, text: string, color: string, size = 26) {
  return `<text x="${x}" y="${y}" font-family="'Archivo','Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${size}" fill="${color}" filter="url(#glow)" opacity="0.9">${text}</text>
<text x="${x}" y="${y}" font-family="'Archivo','Helvetica Neue',Arial,sans-serif" font-weight="700" font-size="${size}" fill="${color}">${text}</text>`;
}

const sheenStrip = (x: number, y: number, w: number, h: number, rx = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#sheen)"/>`;

function shape(kind: RenderKind, p: Pal, accent: string): Shape {
  switch (kind) {
    case "laptop":
      return {
        floor: 690,
        shadowW: 420,
        detail: [470, 150, 400, 400],
        svg: `
<rect x="175" y="150" width="650" height="450" rx="20" fill="${p.lo}"/>
<rect x="180" y="155" width="640" height="440" rx="17" fill="#0C0E13"/>
<rect x="204" y="180" width="592" height="390" rx="4" fill="url(#screen)"/>
<path d="M204 470 C330 380 470 520 620 410 S760 340 796 360 L796 570 L204 570 Z" fill="#070b1f" opacity="0.55"/>
<path d="M204 520 C360 450 520 560 796 440 L796 570 L204 570 Z" fill="#070b1f" opacity="0.6"/>
<circle cx="640" cy="300" r="26" fill="#ffd31a"/>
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
${["#00A3E0", "#E6007E", "#ffd31a", "#1B1D22"].map((c, i) => `<rect x="${640 + i * 34}" y="${480 + (i % 2) * 0}" width="24" height="80" rx="6" fill="#0D0F14" opacity="0.4"/><rect x="${642 + i * 34}" y="${500}" width="20" height="58" rx="5" fill="${c}"/>`).join("")}
<rect x="240" y="478" width="130" height="40" rx="8" fill="url(#dark)"/>
<circle cx="262" cy="498" r="6" fill="${accent}"/>
${sheenStrip(206, 470, 30, 260, 15)}`,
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
<rect x="166" y="146" width="668" height="400" rx="14" fill="#05070F"/>
<rect x="186" y="166" width="628" height="362" rx="3" fill="url(#screen)"/>
<path d="M186 440 C320 360 460 500 620 390 S780 330 814 350 L814 528 L186 528 Z" fill="#070b1f" opacity="0.5"/>
<circle cx="660" cy="270" r="28" fill="#ffd31a"/>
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
${Array.from({ length: 13 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<circle cx="${388 + c * 28}" cy="${490 + r * 28}" r="7" fill="#05070F" opacity="0.55"/>`).join("")).join("")}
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
${Array.from({ length: 4 }, (_, r) => Array.from({ length: 22 }, (_, c) => `<rect x="${560 + c * 15}" y="${464 + r * 18}" width="9" height="9" rx="2" fill="#05070F" opacity="0.5"/>`).join("")).join("")}
<circle cx="900" cy="499" r="9" fill="${accent}"/>`,
      };
    case "receipt-printer":
      return {
        floor: 762,
        shadowW: 200,
        detail: [330, 240, 360, 360],
        svg: `
<path d="M405 470 L415 236 L585 236 L595 470 Z" fill="#FFFFFF"/>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${430}" y="${262 + i * 26}" width="${i % 3 === 0 ? 140 : 100 - (i % 2) * 20}" height="7" fill="${i === 0 ? "#0e1430" : "#B9AEB6"}"/>`).join("")}
<rect x="330" y="430" width="340" height="332" rx="34" fill="url(#body)"/>
<rect x="330" y="430" width="340" height="332" rx="34" fill="url(#rim)"/>
<path d="M330 500 Q500 450 670 500" stroke="${p.edge}" stroke-width="4" fill="none" opacity="0.6"/>
<rect x="390" y="462" width="220" height="12" rx="6" fill="#05070F"/>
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
<rect x="356" y="760" width="40" height="14" rx="3" fill="#05070F"/><rect x="408" y="760" width="40" height="14" rx="3" fill="#05070F"/>
<rect x="250" y="160" width="500" height="380" rx="22" fill="${p.lo}"/>
<rect x="262" y="172" width="476" height="356" rx="14" fill="#05070F"/>
<rect x="282" y="192" width="436" height="316" rx="4" fill="#eef0ec"/>
<rect x="282" y="192" width="436" height="40" fill="#2440f0"/>
${Array.from({ length: 9 }, (_, i) => `<rect x="${298 + (i % 3) * 92}" y="${248 + Math.floor(i / 3) * 80}" width="80" height="68" rx="8" fill="${["#e1e4df", "#f6ebc4", "#c9cfdc"][i % 3]}"/>`).join("")}
<rect x="586" y="248" width="116" height="200" rx="8" fill="#e1e4df"/>
<rect x="586" y="460" width="116" height="36" rx="8" fill="#ffd31a"/>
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
${Array.from({ length: 24 }, (_, i) => { const c = i % 12, r = Math.floor(i / 12); const x = 120 + c * 50 + Math.floor(c / 6) * 20; const y = 466 + r * 44; return `<rect x="${x}" y="${y}" width="40" height="34" rx="3" fill="#05070F"/><rect x="${x + 8}" y="${y + 20}" width="24" height="10" fill="#2A2530"/><circle cx="${x + 34}" cy="${y + 6}" r="3" fill="${(i * 7) % 5 ? "#3DCB73" : "#F2A541"}"/>`; }).join("")}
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
  const tone = view === "lit" ? `<g style="mix-blend-mode:multiply" opacity="0.18"><rect width="1000" height="1000" fill="#070b1f"/></g>` : "";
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
