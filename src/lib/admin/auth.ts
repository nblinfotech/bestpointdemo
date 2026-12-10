"use client";

/**
 * Admin sign-in, as seen from the panel. The checks happen on the server
 * (src/lib/server/auth.ts); this file calls it and keeps the answer so the
 * panel can show who is signed in.
 */

export { passwordProblems, passwordRules, strength } from "./password";

export const DEFAULT_USER = "admin";

type Status = { user: string; defaultPassword: boolean; changedAt: number | null };

let status: Status | null = null;
let lockUntil = 0;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
export function onAuthChange(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function setStatus(s: Status | null) {
  status = s;
  notify();
}

export const currentUser = () => status?.user ?? DEFAULT_USER;
/** True while the panel still uses the first-time password. */
export const usingDefaultPassword = () => status?.defaultPassword ?? false;
export const passwordChangedAt = () => status?.changedAt ?? null;
export const isSignedIn = () => status !== null;

/** Seconds until sign-in is allowed again, 0 when it is open. */
export const lockedFor = () => Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));

async function post(url: string, body?: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) });
  return { res, json: (await res.json().catch(() => ({}))) as Record<string, unknown> };
}

/** Asks the server whether this browser is still signed in. */
export async function loadSession(): Promise<"in" | "out" | { error: string }> {
  try {
    const res = await fetch("/api/admin/session", { cache: "no-store" });
    if (res.status === 401) {
      setStatus(null);
      return "out";
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { error: String(json.error ?? "The server did not answer.") };
    setStatus(json as Status);
    return "in";
  } catch {
    return { error: "Could not reach the website. Check the internet connection." };
  }
}

export type SignInResult =
  | { ok: true }
  | { ok: false; reason: "wrong"; triesLeft: number }
  | { ok: false; reason: "locked"; seconds: number }
  | { ok: false; reason: "error"; message: string };

export async function signIn(user: string, password: string): Promise<SignInResult> {
  try {
    const { res, json } = await post("/api/admin/login", { user, password });
    if (res.ok) {
      setStatus(json.status as Status);
      return { ok: true };
    }
    if (json.reason === "locked") {
      lockUntil = Date.now() + Number(json.seconds) * 1000;
      return { ok: false, reason: "locked", seconds: Number(json.seconds) };
    }
    if (json.reason === "wrong") return { ok: false, reason: "wrong", triesLeft: Number(json.triesLeft) };
    return { ok: false, reason: "error", message: String(json.error ?? "Sign-in is not working right now.") };
  } catch {
    return { ok: false, reason: "error", message: "Could not reach the website. Check the internet connection." };
  }
}

export async function signOut() {
  setStatus(null);
  await post("/api/admin/logout").catch(() => {});
}

/** Called when the server says the session has ended. */
export const markSignedOut = () => setStatus(null);

export async function changePassword(currentPassword: string, newUser: string, newPassword: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const { res, json } = await post("/api/admin/password", { current: currentPassword, user: newUser, password: newPassword });
    if (res.status === 401) {
      markSignedOut();
      return { ok: false, error: "Your session ended. Please sign in again." };
    }
    if (!res.ok) return { ok: false, error: String(json.error ?? "The password was not changed.") };
    setStatus(json.status as Status);
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reach the website. Check the internet connection." };
  }
}
