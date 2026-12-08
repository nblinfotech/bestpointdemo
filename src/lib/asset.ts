import { basePath } from "@/config/base-path";

/**
 * Puts the site's base path in front of a file in /public (e.g. "/brands/hp.svg").
 * Next adds it to <Link> on its own, but not to image sources or plain <a> tags.
 * Uploads (data:, blob:), outside links and paths already prefixed are left alone.
 */
export function asset(src: string): string;
export function asset(src: string | undefined): string | undefined;
export function asset(src: string | undefined) {
  if (!src || !basePath || !src.startsWith("/") || src.startsWith("//")) return src;
  if (src === basePath || src.startsWith(`${basePath}/`) || src.startsWith(`${basePath}#`)) return src;
  return basePath + src;
}
