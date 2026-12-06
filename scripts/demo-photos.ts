/**
 * Downloads the showroom's sample product photos from Wikimedia Commons,
 * removes plain backgrounds and writes:
 *   public/products/<slug>.webp
 *   src/data/demoPhotos.ts   (sizes, credits and licences)
 *
 * Only freely licensed photos are listed in scripts/demo-photos.json.
 * Run with: npm run photos
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { removeBackground } from "../src/lib/bgremove.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
/** Photo per product; "cutout": false keeps the photo's own background (set after checking the result by eye). */
const picks = JSON.parse(readFileSync(join(root, "scripts/demo-photos.json"), "utf8")) as Record<string, { title: string; cutout?: boolean }>;
const outDir = join(root, "public/products");
const cacheDir = join(root, "node_modules/.cache/demo-photos");
mkdirSync(outDir, { recursive: true });
mkdirSync(cacheDir, { recursive: true });
const UA = { "User-Agent": "ProductCatalogDemo/1.0 (sample photos, licence recorded)" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchRetry(url: string) {
  for (let t = 0; t < 8; t++) {
    await sleep(800 + t * 5000);
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) });
      if (r.ok) return r;
    } catch {
      // network hiccup: wait and try again
    }
  }
  throw new Error(`Failed ${url}`);
}

const strip = (s = "") => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

type Meta = { src: string; width: number; height: number; cutout: boolean; credit: { author: string; license: string; licenseUrl: string; source: string } };
const meta: Record<string, Meta> = {};

for (const [slug, pick] of Object.entries(picks)) {
  const title = pick.title;
  const cached = join(cacheDir, `${slug}-${createHash("sha1").update(title).digest("hex").slice(0, 8)}.json`);
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1600`;
  type Info = { thumburl: string; descriptionurl: string; extmetadata: Record<string, { value: string }> };
  let ii: Info;
  let buf: Buffer;
  if (existsSync(cached) && existsSync(`${cached}.img`)) {
    ii = JSON.parse(readFileSync(cached, "utf8")) as Info;
    buf = readFileSync(`${cached}.img`);
  } else {
    const j = await (await fetchRetry(api)).json();
    ii = (Object.values(j.query.pages)[0] as { imageinfo: Info[] }).imageinfo[0];
    buf = Buffer.from(await (await fetchRetry(ii.thumburl)).arrayBuffer());
    writeFileSync(cached, JSON.stringify(ii));
    writeFileSync(`${cached}.img`, buf);
  }
  const m = ii.extmetadata;

  const base = sharp(buf).rotate().resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true });
  const { data, info } = await base.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const r =
    pick.cutout === false
      ? { removed: false as const, reason: "kept by choice", data: new Uint8ClampedArray(0), box: { x: 0, y: 0, w: 0, h: 0 } }
      : removeBackground(new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), info.width, info.height);

  // Every photo ends up as a square studio shot on white.
  const S = 1200;
  let img: ReturnType<typeof sharp>;
  if (r.removed) {
    const cut = await sharp(Buffer.from(r.data.buffer), { raw: { width: info.width, height: info.height, channels: 4 } })
      .extract({ left: r.box.x, top: r.box.y, width: r.box.w, height: r.box.h })
      .png()
      .toBuffer();
    const { data: prod, info: pi } = await sharp(cut)
      .resize({ width: Math.round(S * 0.8), height: Math.round(S * 0.7), fit: "inside" })
      .png()
      .toBuffer({ resolveWithObject: true });
    const left = Math.round((S - pi.width) / 2);
    const top = Math.round((S - pi.height) / 2 - S * 0.02);
    const shadowY = top + pi.height - Math.round(S * 0.005);
    const shadow = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${S * 0.014}"/></filter></defs>` +
        `<ellipse cx="${S / 2}" cy="${shadowY}" rx="${pi.width * 0.4}" ry="${S * 0.018}" fill="#0e1430" opacity="0.2" filter="url(#b)"/></svg>`,
    );
    img = sharp({ create: { width: S, height: S, channels: 3, background: "#ffffff" } })
      .composite([{ input: shadow }, { input: prod, left, top }])
      .webp({ quality: 86 });
  } else {
    // Kept whole: square it off on its own backdrop colour.
    const { data: px, info: bi } = await base.clone().removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let rr = 0, gg = 0, bb = 0, k = 0;
    for (let x = 0; x < bi.width; x++) {
      for (const y of [0, bi.height - 1]) {
        const i = (y * bi.width + x) * 3;
        rr += px[i]; gg += px[i + 1]; bb += px[i + 2]; k++;
      }
    }
    const bg = { r: Math.round(rr / k), g: Math.round(gg / k), b: Math.round(bb / k) };
    // A light grey or cream backdrop is lifted to pure white, like a studio shot.
    const light = Math.min(bg.r, bg.g, bg.b) > 185;
    const toned = light ? base.clone().linear([255 / bg.r, 255 / bg.g, 255 / bg.b], [0, 0, 0]) : base.clone();
    if (light) Object.assign(bg, { r: 255, g: 255, b: 255 });
    const fitted = await sharp(await toned.png().toBuffer()).resize({ width: Math.round(S * 0.92), height: Math.round(S * 0.92), fit: "inside" }).toBuffer({ resolveWithObject: true });
    img = sharp({ create: { width: S, height: S, channels: 3, background: bg } })
      .composite([{ input: fitted.data, left: Math.round((S - fitted.info.width) / 2), top: Math.round((S - fitted.info.height) / 2) }])
      .webp({ quality: 86 });
  }
  // The file name carries a short content hash, so browsers and the image
  // cache never show an older version after a photo changes.
  const { data: bytes, info: done } = await img.toBuffer({ resolveWithObject: true });
  const name = `${slug}-${createHash("sha1").update(bytes).digest("hex").slice(0, 8)}.webp`;
  for (const old of readdirSync(outDir)) if (old.startsWith(`${slug}-`) || old === `${slug}.webp`) rmSync(join(outDir, old));
  writeFileSync(join(outDir, name), bytes);
  meta[slug] = {
    src: `/products/${name}`,
    width: done.width,
    height: done.height,
    cutout: r.removed,
    credit: {
      author: strip(m.Artist?.value) || "Unknown",
      license: strip(m.LicenseShortName?.value),
      licenseUrl: strip(m.LicenseUrl?.value),
      source: ii.descriptionurl,
    },
  };
  console.log(slug, r.removed ? "cut out" : `kept (${r.reason})`, `${done.width}x${done.height}`);
}

const body = `// Generated by scripts/demo-photos.ts. Do not edit by hand.
/**
 * Sample photos from Wikimedia Commons used until the store's own photos are
 * added. Each is freely licensed; credits are shown on the product page.
 * "cutout" means the plain background was removed (a modification under the
 * licence terms).
 */
export type DemoPhoto = { src: string; width: number; height: number; cutout: boolean; credit: { author: string; license: string; licenseUrl: string; source: string } };

export const demoPhotos: Record<string, DemoPhoto> = ${JSON.stringify(meta, null, 2)};
`;
writeFileSync(join(root, "src/data/demoPhotos.ts"), body);
console.log(`Wrote ${Object.keys(meta).length} photos`);
