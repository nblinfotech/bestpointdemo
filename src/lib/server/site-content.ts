import { connection } from "next/server";
import { applyContent, type PublicContent } from "@/lib/content/apply";
import { publicView, readContent } from "./content";
import { dbConfigured } from "./db";

/**
 * The admin panel's saved content for the public pages.
 *
 * Every page calls siteContent() before it renders: the page then renders
 * for each visit (not once at build time) with the latest saved content.
 * The database is asked at most once every few seconds; a save in the panel
 * clears that copy at once (invalidateSiteContent).
 */

const FRESH_MS = 5_000;
let cached: { at: number; value: PublicContent | null } | null = null;
let pending: Promise<PublicContent | null> | null = null;

export function invalidateSiteContent() {
  cached = null;
}

async function load(): Promise<PublicContent | null> {
  if (!dbConfigured()) return null;
  try {
    const stored = await readContent();
    return stored ? { data: publicView(stored.data), rev: stored.rev, updatedAt: stored.updatedAt } : null;
  } catch (e) {
    // The site keeps working with its built-in content if the database is down.
    console.error("[content] could not read the saved content", e);
    return cached?.value ?? null;
  }
}

export async function loadPublicContent(): Promise<PublicContent | null> {
  if (cached && Date.now() - cached.at < FRESH_MS) return cached.value;
  pending ??= load().then((value) => {
    cached = { at: Date.now(), value };
    pending = null;
    return value;
  });
  return pending;
}

/** Loads the saved content and puts it into the site. Call at the top of every public page, layout and metadata function. */
export async function siteContent(): Promise<PublicContent | null> {
  await connection();
  const content = await loadPublicContent();
  applyContent(content);
  return content;
}
