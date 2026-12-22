import { and, asc, desc, eq, gt, inArray, max, sql } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import type { ClubEvent } from "@/db/schema";
import type { EventRow } from "./filters";
import { addWeeks } from "./pacific";
import { onPaper } from "./waiver";

const { events, members, registrations, applications } = schema;
// "events.id" is written out because an unqualified id would mean the registration's own id in here.
const attendingCount = sql<number>`(select count(*) from registrations r where r.event_id = events.id and r.status = 'attending')`;
const WEEK = 7 * 86_400_000;

/**
 * Keeps an unattended demo from running out of events: when little is left on the calendar, every event moves
 * forward by the same number of whole weeks, so weekdays and clock times stay put.
 */
async function rollDemoDates() {
  const now = Date.now();
  const [{ last }] = await db.select({ last: max(events.startsAt) }).from(events);
  if (!last || last > now + 3 * WEEK) return;
  const weeks = Math.ceil((now + 6 * WEEK - last) / WEEK);
  await db.transaction(async (tx) => {
    // Checked again inside the transaction, so two visitors at once don't move everything twice.
    const [again] = await tx.select({ last: max(events.startsAt) }).from(events);
    if (again.last !== last) return;
    for (const e of await tx.select({ id: events.id, s: events.startsAt, t: events.endsAt }).from(events)) {
      await tx.update(events).set({ startsAt: addWeeks(e.s, weeks), endsAt: addWeeks(e.t, weeks) }).where(eq(events.id, e.id));
    }
  });
}

/** Approved events that haven't started. Visitors only get public ones. */
export async function upcomingEvents(memberView: boolean): Promise<EventRow[]> {
  await rollDemoDates();
  const rows = await db
    .select({ e: events, first: members.firstName, last: members.lastName, attending: attendingCount })
    .from(events)
    .innerJoin(members, eq(members.id, events.leaderId))
    .where(and(eq(events.status, "approved"), gt(events.startsAt, Date.now()), memberView ? undefined : eq(events.isPublic, true)))
    .orderBy(asc(events.startsAt));
  return rows.map(({ e, first, last, attending }) => ({
    id: e.id, title: e.title, activity: e.activity, kind: e.kind, level: e.level, startsAt: e.startsAt, endsAt: e.endsAt, area: e.area, location: e.location,
    description: e.description, capacity: e.capacity, attending, mode: e.mode, isPublic: e.isPublic, leaderId: e.leaderId, leaderName: `${first} ${last}`,
  }));
}

export async function membersOnlyCount(): Promise<number> {
  return db.$count(events, and(eq(events.status, "approved"), gt(events.startsAt, Date.now()), eq(events.isPublic, false)));
}

export async function myRegistrations(memberId: number | undefined) {
  if (!memberId) return new Map<number, string>();
  const rows = await db.select().from(registrations).where(and(eq(registrations.memberId, memberId), inArray(registrations.status, ["requested", "attending", "waitlist"])));
  return new Map(rows.map((r) => [r.eventId, r.status as string]));
}

export const getEvent = cache(async (id: number) => {
  if (!Number.isInteger(id)) return null;
  const [row] = await db.select({ event: events, leader: members }).from(events).innerJoin(members, eq(members.id, events.leaderId)).where(eq(events.id, id));
  return row ?? null;
});

/** The emergency contact from a member's most recent waiver, to save typing it again. */
export async function lastEmergencyContact(memberId: number) {
  const rows = await db.select({ waiver: registrations.waiver }).from(registrations).where(eq(registrations.memberId, memberId));
  const [latest] = rows.flatMap((r) => (r.waiver && !onPaper(r.waiver) ? [r.waiver] : [])).sort((a, b) => b.signedAt - a.signedAt);
  return { emergencyName: latest?.emergencyName ?? "", emergencyPhone: latest?.emergencyPhone ?? "" };
}

export async function getRoster(eventId: number) {
  return db
    .select({ reg: registrations, member: members })
    .from(registrations)
    .innerJoin(members, eq(members.id, registrations.memberId))
    .where(eq(registrations.eventId, eventId))
    .orderBy(asc(registrations.signedUpAt), asc(registrations.id));
}

export async function eventsLedBy(memberId: number) {
  const requested = sql<number>`(select count(*) from registrations r where r.event_id = events.id and r.status = 'requested')`;
  return db.select({ event: events, attending: attendingCount, requested }).from(events).where(and(eq(events.leaderId, memberId), gt(events.startsAt, Date.now()))).orderBy(asc(events.startsAt));
}

export async function pendingEvents(activities: ClubEvent["activity"][]) {
  if (!activities.length) return [];
  return db.select({ event: events, leader: members }).from(events).innerJoin(members, eq(members.id, events.leaderId))
    .where(and(eq(events.status, "pending"), inArray(events.activity, activities))).orderBy(asc(events.startsAt));
}

export const listMembers = () => db.select().from(members).where(eq(members.hidden, false)).orderBy(asc(members.firstName), asc(members.lastName));
export const listApplications = () => db.select().from(applications).orderBy(desc(applications.submittedAt));
