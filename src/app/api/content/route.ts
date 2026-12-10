import { dbConfigured } from "@/lib/server/db";
import { publicView, readContent } from "@/lib/server/content";
import { failure, noStore } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** What the admin panel saved, for the public pages. Null until the first save. */
export async function GET() {
  if (!dbConfigured()) return Response.json({ data: null }, { headers: noStore });
  try {
    const stored = await readContent();
    return Response.json({ data: stored ? publicView(stored.data) : null, rev: stored?.rev ?? 0 }, { headers: noStore });
  } catch (e) {
    return failure(e);
  }
}
