import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { clientIp, COOKIE, cookieOptions, signIn } from "@/lib/server/auth";
import { failure } from "@/lib/server/http";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as { user?: unknown; password?: unknown } | null;
    const user = typeof body?.user === "string" ? body.user : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const r = await signIn(clientIp(req), user, password);
    if (!r.ok) return Response.json(r, { status: r.reason === "locked" ? 429 : 401 });
    (await cookies()).set(COOKIE, r.token, cookieOptions);
    return Response.json({ ok: true, status: r.status });
  } catch (e) {
    return failure(e);
  }
}
