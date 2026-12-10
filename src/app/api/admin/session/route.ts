import type { NextRequest } from "next/server";
import { sessionFrom } from "@/lib/server/auth";
import { failure, noStore, unauthorized } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const status = await sessionFrom(req);
    return status ? Response.json(status, { headers: noStore }) : unauthorized();
  } catch (e) {
    return failure(e);
  }
}
