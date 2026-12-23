// A space is where the people around an event or a school share messages, pictures and files.
import { eq } from "drizzle-orm";
import { SCHOOLS } from "@/content/schools";
import { db, schema } from "@/db";
import { eventSpaceRules, type SpaceRules } from "./space-rules";
import { inGroup, isGroup } from "./groups";
import { canManage, isOfficer, type Viewer } from "./viewer";

/** The groups a member has joined, not counting the automatic one. */
export async function joinedGroups(memberId: number): Promise<string[]> {
  return (await db.select({ group: schema.groupMembers.group }).from(schema.groupMembers).where(eq(schema.groupMembers.memberId, memberId))).map((r) => r.group);
}

/** A moderator can remove anyone's message or file. posterId and leaderIds are set for events only. */
export type SpaceAccess = SpaceRules & { moderator: boolean; posterId?: number; leaderIds?: number[] };

/** Null when there is no such space for this person. */
export async function spaceAccess(space: string, viewer: Viewer): Promise<SpaceAccess | null> {
  const [kind, key] = space.split(":");
  if (kind === "school") return viewer.member && SCHOOLS.some((s) => s.slug === key) ? { chat: true, upload: true, allFiles: true, moderator: isOfficer(viewer) } : null;
  if (kind === "group") {
    const me = viewer.member;
    if (!me || !isGroup(key)) return null;
    const moderator = isOfficer(viewer) || me.headsGroups.includes(key);
    return moderator || inGroup(key, await joinedGroups(me.id)) ? { chat: true, upload: true, allFiles: true, moderator } : null;
  }
  if (kind !== "event" || !/^\d+$/.test(key ?? "")) return null;
  const [e] = await db.select().from(schema.events).where(eq(schema.events.id, Number(key)));
  if (!e) return null;
  const manage = canManage(viewer, e);
  const rules = eventSpaceRules(e, viewer.member?.id, manage);
  return rules && { ...rules, moderator: manage, posterId: e.leaderId, leaderIds: [e.leaderId, ...e.coLeaders] };
}
