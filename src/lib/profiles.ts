// What of a person's profile others get to see.
import { and, eq } from "drizzle-orm";
import { cache } from "react";
import { SCHOOL_INFO } from "@/content/school-info";
import { db, schema } from "@/db";

const { members, events } = schema;

/** Member id to the things they keep off their profile. */
export const hiddenItems = cache(async () => new Map((await db.select({ id: members.id, hidden: members.hiddenItems }).from(members)).map((r) => [r.id, new Set(r.hidden)])));

/** People who left the directory. Their profile is theirs alone. */
export const privatePeople = cache(async () => new Set((await db.select({ id: members.id }).from(members).where(eq(members.hidden, true))).map((r) => r.id)));

export const displayNames = cache(async () => new Map((await db.select({ id: members.id, name: members.displayName }).from(members)).map((r) => [r.id, r.name])));

/** Whether anyone but its owner may see this person's picture. */
export const photoShown = async (id: number) => !(await hiddenItems()).get(id)?.has("photo") && !(await privatePeople()).has(id);

/** People a visitor already sees by name: anyone with a club role, school leaders, and leaders of public events. */
export const publicPeople = cache(async () => {
  const [people, open] = await Promise.all([
    db.select().from(members),
    db.select({ leader: events.leaderId, co: events.coLeaders }).from(events).where(and(eq(events.isPublic, true), eq(events.status, "approved"))),
  ]);
  return new Set<number>([
    ...people.filter((m) => m.officerTitle || m.headsGroups.length || m.leads.length).map((m) => m.id),
    ...Object.values(SCHOOL_INFO).map((s) => s.director),
    ...open.flatMap((e) => [e.leader, ...e.co]),
  ]);
});
