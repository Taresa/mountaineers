import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db, schema } from "@/db";
import { ACTIVITIES, activitiesFor } from "./activities";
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

type Owned = Pick<ClubEvent, "leaderId" | "activity">;
export const canReview = (v: Viewer, e: Owned) => !!v.member?.headsGroups.includes(ACTIVITIES[e.activity].group);
/** Leaders run their own events. Whoever heads the activity group can step in, and officers can on any meeting. */
export const canManage = (v: Viewer, e: Owned) => !!v.member && (v.member.id === e.leaderId || canReview(v, e) || (e.activity === "meetings" && !!v.member.officerTitle));
export const isOfficer = (v: Viewer) => !!v.member?.officerTitle;
export const canLead = (v: Viewer) => !!v.member && activitiesFor(v.member).length > 0;
