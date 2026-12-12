import type { Bi } from "@/lib/admin/storage";

/**
 * Every piece of wording on the public site that the "Website text" editor
 * can change: the English and Arabic dictionaries, plus the services, FAQ and
 * export-country lists. Each text gets a stable key; the admin's edits are
 * stored by that key (AdminData.texts) and written over the defaults when a
 * page is rendered.
 *
 * Key forms:
 *   t:<path>        a dictionary text (en and ar trees share the path)
 *   p:<root>.<path> an { en, ar } pair inside a data list
 *   l:<root>.<path>.<i>  item i of an { en: [], ar: [] } list
 */

export type TextRow = { key: string; section: string; label: string; en: string; ar: string; long: boolean };

/** The trees the rows come from. Pass the original (unchanged) content to list rows, the live content to apply edits. */
export type TextTrees = { en: object; ar: object; data: Record<string, unknown> };

const SECTIONS: Record<string, string> = {
  home: "Homepage",
  nav: "Menu and header",
  footer: "Footer",
  about: "About page",
  contact: "Contact page",
  servicesPage: "Services page",
  services: "Services list",
  faqs: "Questions and answers (FAQ)",
  categories: "Department pages",
  listing: "Showroom (all products)",
  product: "Product page",
  specs: "Specification names",
  builder: "Assemble your PC",
  cart: "Cart and WhatsApp messages",
  common: "Buttons and labels",
  exportMarkets: "Export countries",
  meta: "Search engines: homepage",
  seo: "Search engines: other pages",
  notFound: "Page not found",
  shutter: "Loading screen",
};
export const sectionOrder = Object.keys(SECTIONS);
export const sectionName = (id: string) => SECTIONS[id] ?? id;

/** Texts edited elsewhere in the panel, so they are left out here. */
const managedElsewhere = (path: string) => path.startsWith("home.slides.") || /^categories\.[^.]+\.title$/.test(path) || path === "home.brandsTitle";

const words = (seg: string) => {
  if (/^\d+$/.test(seg)) return `#${Number(seg) + 1}`;
  const s = seg.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
};
const labelOf = (segs: string[]) => segs.map(words).join(" › ") || "Text";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const isPair = (v: unknown): v is Bi => isObj(v) && typeof v.en === "string" && typeof v.ar === "string" && Object.keys(v).length === 2;
const isList = (v: unknown): v is { en: string[]; ar: string[] } => isObj(v) && Array.isArray(v.en) && Array.isArray(v.ar);

function at(root: unknown, segs: string[]): unknown {
  let cur = root;
  for (const s of segs) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Obj)[s];
  }
  return cur;
}

function put(root: unknown, segs: string[], value: string) {
  const parent = at(root, segs.slice(0, -1));
  const last = segs[segs.length - 1];
  if (parent && typeof parent === "object" && typeof (parent as Obj)[last] === "string") (parent as Obj)[last] = value;
}

/** All editable texts, in display order. */
export function textRows(trees: TextTrees): TextRow[] {
  const rows: TextRow[] = [];
  const add = (key: string, section: string, segs: string[], en: string, ar: string) =>
    rows.push({ key, section, label: labelOf(segs), en, ar, long: en.length > 70 || en.includes("\n") });

  // Dictionaries: walk English, read Arabic at the same place.
  const walk = (node: unknown, segs: string[]) => {
    if (typeof node === "string") {
      const path = segs.join(".");
      if (managedElsewhere(path)) return;
      const ar = at(trees.ar, segs);
      add(`t:${path}`, segs[0], segs.slice(1), node, typeof ar === "string" ? ar : "");
      return;
    }
    if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walk(v, [...segs, k]);
  };
  walk(trees.en, []);

  // Data lists with { en, ar } pairs.
  const walkData = (node: unknown, segs: string[]) => {
    if (isPair(node)) return add(`p:${segs.join(".")}`, segs[0], segs.slice(1), node.en, node.ar);
    if (isList(node)) {
      node.en.forEach((en, i) => add(`l:${segs.join(".")}.${i}`, segs[0], [...segs.slice(1), String(i)], en, node.ar[i] ?? ""));
      return;
    }
    if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) walkData(v, [...segs, k]);
  };
  walkData(trees.data, []);

  const order = (s: string) => {
    const i = sectionOrder.indexOf(s);
    return i === -1 ? sectionOrder.length : i;
  };
  return rows.map((r, i) => ({ r, i })).sort((a, b) => order(a.r.section) - order(b.r.section) || a.i - b.i).map(({ r }) => r);
}

/** Writes the edited texts into the live trees. Unknown keys (from older versions) are skipped. */
export function applyTexts(trees: TextTrees, texts: Record<string, Bi> | undefined) {
  if (!texts) return;
  for (const [key, v] of Object.entries(texts)) {
    if (!v || typeof v.en !== "string") continue;
    const kind = key.slice(0, 2);
    const segs = key.slice(2).split(".");
    const en = v.en.trim() ? v.en : null;
    const ar = (v.ar ?? "").trim() ? v.ar : null;
    if (kind === "t:") {
      if (en !== null) put(trees.en, segs, en);
      if (ar !== null) put(trees.ar, segs, ar);
    } else if (kind === "p:") {
      const pair = at(trees.data, segs);
      if (isPair(pair)) {
        if (en !== null) pair.en = en;
        if (ar !== null) pair.ar = ar;
      }
    } else if (kind === "l:") {
      const i = Number(segs[segs.length - 1]);
      const list = at(trees.data, segs.slice(0, -1));
      if (isList(list) && i < list.en.length) {
        if (en !== null) list.en[i] = en;
        if (ar !== null) list.ar[i] = ar;
      }
    }
  }
}
