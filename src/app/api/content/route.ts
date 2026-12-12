import { loadPublicContent } from "@/lib/server/site-content";
import { failure, noStore } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** What the admin panel saved, for the public pages. Null until the first save. */
export async function GET() {
  try {
    const c = await loadPublicContent();
    return Response.json({ data: c?.data ?? null, rev: c?.rev ?? 0 }, { headers: noStore });
  } catch (e) {
    return failure(e);
  }
}
