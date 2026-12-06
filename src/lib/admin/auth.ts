"use client";

/**
 * Admin sign-in for the browser-only version of the panel.
 *
 * The password is never stored as text: it is salted and run through
 * PBKDF2 (150,000 rounds of SHA-256) and only the result is kept. Five wrong
 * tries lock sign-in for a minute. This protects against casual access on a
 * shared computer; it is not a replacement for server-side accounts, which
 * come with the hosted version.
 */

const AUTH_KEY = "bp-admin-auth";
const LOCK_KEY = "bp-admin-lock";
const ROUNDS = 150_000;

export const DEFAULT_USER = "admin";
/** First-time password. The panel asks for it to be changed after signing in. */
const DEFAULT_PASSWORD = "Bestpoint@2026";

type AuthRecord = { user: string; salt: string; hash: string; changedAt: number };

const enc = new TextEncoder();
const toHex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) => new Uint8Array(hex.match(/.{2}/g)?.map((h) => parseInt(h, 16)) ?? []);

async function derive(password: string, saltHex: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: fromHex(saltHex), iterations: ROUNDS }, key, 256);
  return toHex(bits);
}

function readRecord(): AuthRecord | null {
  try {
    const s = localStorage.getItem(AUTH_KEY);
    return s ? (JSON.parse(s) as AuthRecord) : null;
  } catch {
    return null;
  }
}

/** Compare in constant time so the check does not leak how close a guess was. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function currentUser() {
  return readRecord()?.user ?? DEFAULT_USER;
}

/** True while the panel still uses the first-time password. */
export function usingDefaultPassword() {
  return readRecord() === null;
}

export function passwordChangedAt() {
  return readRecord()?.changedAt ?? null;
}

async function check(user: string, password: string) {
  const rec = readRecord();
  if (!rec) return user.trim().toLowerCase() === DEFAULT_USER && password === DEFAULT_PASSWORD;
  if (user.trim().toLowerCase() !== rec.user.toLowerCase()) return false;
  return same(await derive(password, rec.salt), rec.hash);
}

/* ── Lockout ───────────────────────────────────────────── */

type Lock = { fails: number; until: number };
function readLock(): Lock {
  try {
    return (JSON.parse(localStorage.getItem(LOCK_KEY) ?? "null") as Lock) ?? { fails: 0, until: 0 };
  } catch {
    return { fails: 0, until: 0 };
  }
}
function writeLock(l: Lock) {
  try {
    localStorage.setItem(LOCK_KEY, JSON.stringify(l));
  } catch {
    /* ignore */
  }
}

/** Seconds until sign-in is allowed again, 0 when it is open. */
export function lockedFor() {
  return Math.max(0, Math.ceil((readLock().until - Date.now()) / 1000));
}

export type SignInResult = { ok: true } | { ok: false; reason: "wrong"; triesLeft: number } | { ok: false; reason: "locked"; seconds: number };

export async function signIn(user: string, password: string): Promise<SignInResult> {
  const wait = lockedFor();
  if (wait > 0) return { ok: false, reason: "locked", seconds: wait };
  if (await check(user, password)) {
    writeLock({ fails: 0, until: 0 });
    return { ok: true };
  }
  const l = readLock();
  const fails = l.fails + 1;
  if (fails >= 5) {
    writeLock({ fails: 0, until: Date.now() + 60_000 });
    return { ok: false, reason: "locked", seconds: 60 };
  }
  writeLock({ fails, until: 0 });
  return { ok: false, reason: "wrong", triesLeft: 5 - fails };
}

/* ── Password rules ────────────────────────────────────── */

export const passwordRules = [
  { key: "length", label: "At least 10 characters", test: (p: string) => p.length >= 10 },
  { key: "upper", label: "A capital letter (A–Z)", test: (p: string) => /[A-Z]/.test(p) },
  { key: "lower", label: "A small letter (a–z)", test: (p: string) => /[a-z]/.test(p) },
  { key: "number", label: "A number (0–9)", test: (p: string) => /[0-9]/.test(p) },
  { key: "symbol", label: "A symbol, like ! @ # $ %", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  { key: "space", label: "No spaces", test: (p: string) => p.length > 0 && !/\s/.test(p) },
] as const;

const common = ["password", "123456", "qwerty", "bestpoint", "admin", "letmein", "welcome", "dubai"];

/** 0 (empty) to 4 (strong). */
export function strength(p: string, user = "") {
  if (!p) return 0;
  const passed = passwordRules.filter((r) => r.test(p)).length;
  let score = passed <= 2 ? 1 : passed <= 4 ? 2 : passed === 5 ? 3 : 4;
  if (p.length >= 14 && score === 4) score = 4;
  const lower = p.toLowerCase();
  if (common.some((w) => lower.includes(w)) || (user && lower.includes(user.toLowerCase()))) score = Math.min(score, 2);
  if (/(.)\1\1/.test(p)) score = Math.min(score, 2);
  return score;
}

export function passwordProblems(p: string, user: string) {
  const problems: string[] = passwordRules.filter((r) => !r.test(p)).map((r) => r.label);
  const lower = p.toLowerCase();
  if (common.some((w) => lower.includes(w))) problems.push("Avoid common words like “password” or the shop name");
  if (user && lower.includes(user.toLowerCase())) problems.push("Do not include your username");
  if (/(.)\1\1/.test(p)) problems.push("Avoid the same character three times in a row");
  return problems;
}

export async function changePassword(currentPassword: string, newUser: string, newPassword: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await check(currentUser(), currentPassword))) return { ok: false, error: "Your current password is not right." };
  const user = newUser.trim();
  if (!/^[A-Za-z0-9._-]{3,32}$/.test(user)) return { ok: false, error: "The username can use letters, numbers, dots, dashes and underscores (3 to 32 characters)." };
  const problems = passwordProblems(newPassword, user);
  if (problems.length) return { ok: false, error: `The new password needs: ${problems[0].toLowerCase()}.` };
  if (newPassword === currentPassword) return { ok: false, error: "Choose a password different from the current one." };
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  const record: AuthRecord = { user, salt, hash: await derive(newPassword, salt), changedAt: Date.now() };
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(record));
  } catch {
    return { ok: false, error: "The browser would not save the new password. Check that site storage is allowed." };
  }
  return { ok: true };
}
