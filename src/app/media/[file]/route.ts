import type { NextRequest } from "next/server";
import { EXT_MIME, readImage } from "@/lib/server/content";
import { failure } from "@/lib/server/http";

/** Photos uploaded in the admin panel. The name is a hash of the bytes, so it never changes. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/media/[file]">) {
  const { file } = await ctx.params;
  const m = /^([0-9a-f]{64})\.([a-z]+)$/.exec(file);
  if (!m || !EXT_MIME[m[2]]) return new Response("Not found", { status: 404 });
  try {
    const img = await readImage(m[1]);
    if (!img) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(img.data), {
      headers: {
        "Content-Type": img.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // An uploaded SVG opened on its own cannot run scripts.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch (e) {
    return failure(e);
  }
}
