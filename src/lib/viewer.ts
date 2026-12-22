import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db, schema } from "@/db";
import { ACTIVITIES, activitiesFor, isLeading } from "./activities";
import { isRole, ROLES, type Role } from "./roles";
import type { ClubEvent, Member } from "@/db/schema";

export type Viewer = { role: Role; member: Member | null };

/**
 * Who is looking. There is no sign-in: the role switcher sets a cookie, and each role maps to one invented person.
 * Everything asks this function, so real sign-in would replace only this file.
 */
export const getViewer = cache(async (): Promise<Viewer> => {
  const value = (await cookies()).get("role")?.value;
  const role: Role = isRole(value) ? value : "member";
  const id = ROLES[role].memberId;
  if (!id) return { role, member: null };
  const member = await db.query.members.findFirst({ where: eq(schema.members.id, id) });
  return { role, member: member ?? null };
});

type Owned = Pick<ClubEvent, "leaderId" | "coLeaders" | "activity" | "externalUrl">;
// Another organization's event isn't anyone's to edit or review here; officers publish or remove it on the import page.
export const canReview = (v: Viewer, e: Owned) => !e.externalUrl && !!v.member?.headsGroups.includes(ACTIVITIES[e.activity].group);
/** Leaders run their own events. Whoever heads the activity group can step in, and officers can on any meeting. */
export const canManage = (v: Viewer, e: Owned) => !e.externalUrl && !!v.member && (isLeading(v.member.id, e) || canReview(v, e) || (e.activity === "meetings" && !!v.member.officerTitle));
/** Only whoever posted it, or the group leader, chooses the co-leaders. */
export const canAddLeaders = (v: Viewer, e: Owned) => !e.externalUrl && !!v.member && (v.member.id === e.leaderId || canReview(v, e));
export const isOfficer = (v: Viewer) => !!v.member?.officerTitle;
export const canLead = (v: Viewer) => !!v.member && activitiesFor(v.member).length > 0;
