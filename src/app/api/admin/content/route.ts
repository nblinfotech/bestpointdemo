import type { NextRequest } from "next/server";
import { sessionFrom } from "@/lib/server/auth";
import { deleteContent, looksLikeContent, readContent, writeContent } from "@/lib/server/content";
import { failure, noStore, unauthorized } from "@/lib/server/http";
import { invalidateSiteContent } from "@/lib/server/site-content";

export const dynamic = "force-dynamic";

/** Everything the panel edits, including enquiries. */
export async function GET(req: NextRequest) {
  try {
    if (!(await sessionFrom(req))) return unauthorized();
    const stored = await readContent();
    return Response.json({ data: stored?.data ?? null, rev: stored?.rev ?? 0 }, { headers: noStore });
  } catch (e) {
    return failure(e);
  }
}

/** Saves the panel's content. `rev` is the version the panel last loaded. */
export async function PUT(req: NextRequest) {
  try {
    if (!(await sessionFrom(req))) return unauthorized();
    const body = (await req.json().catch(() => null)) as { data?: unknown; rev?: unknown } | null;
    if (!body || !looksLikeContent(body.data) || typeof body.rev !== "number") return Response.json({ error: "That save was not understood." }, { status: 400 });
    const r = await writeContent(body.data, body.rev);
    invalidateSiteContent();
    if (!r.ok) return Response.json({ error: "Changed elsewhere", data: r.conflict?.data ?? null, rev: r.conflict?.rev ?? 0 }, { status: 409, headers: noStore });
    return Response.json({ data: r.data, rev: r.rev }, { headers: noStore });
  } catch (e) {
    return failure(e);
  }
}

/** Back to the website's original content (the login is kept). */
export async function DELETE(req: NextRequest) {
  try {
    if (!(await sessionFrom(req))) return unauthorized();
    await deleteContent();
    invalidateSiteContent();
    return Response.json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}
