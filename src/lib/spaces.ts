// A space is where the people around an event or a school share messages, pictures and files.
import { eq } from "drizzle-orm";
import { SCHOOLS } from "@/content/schools";
import { db, schema } from "@/db";
import { eventSpaceRules, type SpaceRules } from "./space-rules";
import { canManage, isOfficer, type Viewer } from "./viewer";

/** A moderator can remove anyone's message or file. posterId and leaderIds are set for events only. */
export type SpaceAccess = SpaceRules & { moderator: boolean; posterId?: number; leaderIds?: number[] };

/** Null when there is no such space for this person. */
export async function spaceAccess(space: string, viewer: Viewer): Promise<SpaceAccess | null> {
  const [kind, key] = space.split(":");
  if (kind === "school") return viewer.member && SCHOOLS.some((s) => s.slug === key) ? { chat: true, upload: true, allFiles: true, moderator: isOfficer(viewer) } : null;
  if (kind !== "event" || !/^\d+$/.test(key ?? "")) return null;
  const [e] = await db.select().from(schema.events).where(eq(schema.events.id, Number(key)));
  if (!e) return null;
  const manage = canManage(viewer, e);
  const rules = eventSpaceRules(e, viewer.member?.id, manage);
  return rules && { ...rules, moderator: manage, posterId: e.leaderId, leaderIds: [e.leaderId, ...e.coLeaders] };
}
