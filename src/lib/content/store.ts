/**
 * The admin panel's saved content (public part, as JSON text) that this page
 * was rendered with. Set by applyContent on the server and in the browser,
 * read by the hooks in src/lib/admin/live.ts.
 */
let raw: string | null = null;
const listeners = new Set<() => void>();

export const readRaw = () => raw;

export function setRaw(next: string | null) {
  if (next === raw) return;
  raw = next;
  listeners.forEach((l) => l());
}

export function subscribeRaw(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
