import { demoPhotos } from "@/data/demoPhotos";

/**
 * Image helpers shared by the server, the public pages and the admin panel.
 * Kept free of "use client" so server code can call them too.
 */

/** Images that next/image should not try to optimise: drawings, uploads (already shrunk) and outside links. */
export const skipOptimise = (src: string) => src.endsWith(".svg") || !src.startsWith("/") || src.startsWith("/media/");

/**
 * Saved data can point at the drawn render, or at an older version of the
 * sample photo whose file has since been replaced. Swap either for the
 * current photo so old saves never show a broken picture.
 */
export function upgradeImages(slug: string, images: string[]) {
  const photo = demoPhotos[slug]?.src;
  if (!photo) return images;
  const outdated = (src: string) =>
    src === `/renders/${slug}-front.svg` || (src !== photo && new RegExp(`^/products/${slug}(-[0-9a-f]{8})?\\.(webp|jpe?g|png)$`).test(src));
  return images.map((src) => (outdated(src) ? photo : src));
}

/** Any older sample-photo path (from an ad, say) mapped to the current file. */
export function freshSrc(src: string) {
  const m = /^\/products\/(.+)-[0-9a-f]{8}\.(webp|jpe?g|png)$/.exec(src);
  return m && demoPhotos[m[1]] ? demoPhotos[m[1]].src : src;
}
