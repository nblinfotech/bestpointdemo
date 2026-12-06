"use client";

/**
 * Shrinks a photo in the browser before it is saved, so pages stay fast and
 * storage is not filled by phone-camera originals.
 */
export function shrinkImage(file: File, max = 1000, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Not an image"));
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not an image"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/webp", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export type CutoutResult = { src: string; removed: boolean; reason?: "busy" | "nothing" | "error" };

/**
 * Removes a plain background from a photo and trims the empty space around
 * the product. Returns the original when the background is too busy.
 */
export async function cutoutImage(src: string, tolerance = 28): Promise<CutoutResult> {
  const { removeBackground } = await import("@/lib/bgremove");
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("load"));
    i.src = src;
  });
  const max = 1000;
  const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { src, removed: false, reason: "error" };
  ctx.drawImage(img, 0, 0, w, h);
  let pixels: ImageData;
  try {
    pixels = ctx.getImageData(0, 0, w, h);
  } catch {
    return { src, removed: false, reason: "error" }; // picture from a site that blocks this
  }
  // Give the browser a moment to paint the "working" state first.
  await new Promise((r) => setTimeout(r, 30));
  const r = removeBackground(pixels.data, w, h, { tolerance });
  if (!r.removed) return { src, removed: false, reason: r.reason };
  const outPx = ctx.createImageData(w, h);
  outPx.data.set(r.data);
  ctx.putImageData(outPx, 0, 0);
  const pad = Math.round(Math.max(r.box.w, r.box.h) * 0.06);
  const out = document.createElement("canvas");
  out.width = r.box.w + pad * 2;
  out.height = r.box.h + pad * 2;
  out.getContext("2d")?.drawImage(c, r.box.x, r.box.y, r.box.w, r.box.h, pad, pad, r.box.w, r.box.h);
  return { src: out.toDataURL("image/webp", 0.9), removed: true };
}
