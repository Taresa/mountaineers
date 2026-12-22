// A space is where the people around an event or a school share messages, pictures and files.
import { eq } from "drizzle-orm";
import { SCHOOLS } from "@/content/schools";
import { db, schema } from "@/db";
import { canManage, isOfficer, type Viewer } from "./viewer";

/** Null when there is no such space for this person. A moderator can remove anyone's message or file. */
export async function spaceAccess(space: string, viewer: Viewer): Promise<{ moderator: boolean; path: string } | null> {
  if (!viewer.member) return null;
  const [kind, key] = space.split(":");
  if (kind === "school") return SCHOOLS.some((s) => s.slug === key) ? { moderator: isOfficer(viewer), path: `/schools/${key}` } : null;
  if (kind !== "event" || !/^\d+$/.test(key ?? "")) return null;
  const [e] = await db.select().from(schema.events).where(eq(schema.events.id, Number(key)));
  if (!e || e.externalUrl || e.status !== "approved") return null;
  return { moderator: canManage(viewer, e), path: `/events/${e.id}` };
}
