import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { IMAGE_TYPES } from "@/lib/files";
import { spaceAccess } from "@/lib/spaces";
import { getViewer } from "@/lib/viewer";

export async function GET(_: Request, ctx: RouteContext<"/files/[id]">) {
  const id = Number((await ctx.params).id);
  const [file] = Number.isInteger(id) ? await db.select().from(schema.uploads).where(eq(schema.uploads.id, id)) : [];
  const access = file && (await spaceAccess(file.space, await getViewer()));
  // Visitors get only the pictures added by whoever posted the event.
  if (!access || (!access.allFiles && (file.memberId !== access.posterId || !IMAGE_TYPES.includes(file.type)))) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      // Pictures show in the page; everything else downloads, so nothing uploaded can run as part of this site.
      "Content-Disposition": `${IMAGE_TYPES.includes(file.type) ? "inline" : "attachment"}; filename="${file.name}"`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
