import { DbNotConfigured } from "./db";

/** Turns a failure into a JSON reply the admin panel can show. */
export function failure(e: unknown) {
  if (e instanceof DbNotConfigured) return Response.json({ error: e.message, code: "no-db" }, { status: 503 });
  console.error("[api]", e);
  return Response.json({ error: "The server could not reach the database. Please try again in a moment." }, { status: 500 });
}

export const unauthorized = () => Response.json({ error: "Please sign in again.", code: "signed-out" }, { status: 401 });

export const noStore = { "Cache-Control": "no-store" };
