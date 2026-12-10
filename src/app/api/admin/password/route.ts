import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { changePassword, COOKIE, cookieOptions, sessionFrom } from "@/lib/server/auth";
import { failure, unauthorized } from "@/lib/server/http";

export async function POST(req: NextRequest) {
  try {
    if (!(await sessionFrom(req))) return unauthorized();
    const body = (await req.json().catch(() => null)) as { current?: unknown; user?: unknown; password?: unknown } | null;
    const str = (v: unknown) => (typeof v === "string" ? v : "");
    const r = await changePassword(str(body?.current), str(body?.user), str(body?.password));
    if (!r.ok) return Response.json(r, { status: 400 });
    // Other browsers are signed out; this one gets a fresh session.
    (await cookies()).set(COOKIE, r.token, cookieOptions);
    return Response.json({ ok: true, status: r.status });
  } catch (e) {
    return failure(e);
  }
}
