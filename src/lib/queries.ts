import { nameOf } from "./names";
import { and, asc, desc, eq, gt, gte, inArray, isNull, lt, max, or, sql } from "drizzle-orm";
import { cache } from "react";
import { db, schema } from "@/db";
import type { ClubEvent } from "@/db/schema";
import type { EventRow } from "./filters";
import type { ActivityKey, GroupKey } from "./activities";
import { canCall, groupOpenings, inSlot, slotKey } from "./openings";
import { addDays, addWeeks, pacificParts } from "./pacific";
import { onPaper } from "./waiver";

const { events, members, registrations, applications, openings, leaderCalls } = schema;
// "events.id" is written out because an unqualified id would mean the registration's own id in here.
const attendingCount = sql<number>`(select count(*) from registrations r where r.event_id = events.id and r.status = 'attending')`;
const WEEK = 7 * 86_400_000;

/**
 * Keeps an unattended demo from running out of events: when little is left on the calendar, every event moves
 * forward by the same number of whole weeks, so weekdays and clock times stay put.
 * The sample history (ids below zero, see db/seed.ts) never moves.
 */
async function rollDemoDates() {
  const now = Date.now();
  // Other organizations' dates are real, so they never move.
  const moves = and(isNull(events.externalUrl), gt(events.id, 0));
  const [{ last }] = await db.select({ last: max(events.startsAt) }).from(events).where(moves);
  if (!last || last > now + 8 * WEEK) return;
  const weeks = Math.ceil((now + 12 * WEEK - last) / WEEK);
  await db.transaction(async (tx) => {
    // Checked again inside the transaction, so two visitors at once don't move everything twice.
    const [again] = await tx.select({ last: max(events.startsAt) }).from(events).where(moves);
    if (again.last !== last) return;
    for (const e of await tx.select({ id: events.id, s: events.startsAt, t: events.endsAt }).from(events).where(moves)) {
      await tx.update(events).set({ startsAt: addWeeks(e.s, weeks), endsAt: addWeeks(e.t, weeks) }).where(eq(events.id, e.id));
    }
  });
}

/** Approved events that haven't started. Visitors only get public ones. */
export async function upcomingEvents(memberView: boolean): Promise<EventRow[]> {
  await rollDemoDates();
  const rows = await db
    .select({ e: events, first: members.firstName, last: members.lastName, display: members.displayName, attending: attendingCount })
    .from(events)
    .innerJoin(members, eq(members.id, events.leaderId))
    .where(and(eq(events.status, "approved"), gt(events.startsAt, Date.now()), memberView ? undefined : eq(events.isPublic, true)))
    .orderBy(asc(events.startsAt));
  return rows.map(({ e, first, last, display, attending }) => ({
    id: e.id, title: e.title, activity: e.activity, kind: e.kind, level: e.level, startsAt: e.startsAt, endsAt: e.endsAt, area: e.area, location: e.location,
    description: e.description, capacity: e.capacity, attending, mode: e.mode, isPublic: e.isPublic, leaderId: e.leaderId, coLeaders: e.coLeaders, leaderName: e.sourceName ?? nameOf({ firstName: first, lastName: last, displayName: display }), externalUrl: e.externalUrl, sourceName: e.sourceName,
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

/** The emergency contact to fill a waiver with: from the profile, or else the last one they signed. */
export async function lastEmergencyContact(memberId: number) {
  const [own] = await db.select({ emergencyName: members.emergencyName, emergencyPhone: members.emergencyPhone }).from(members).where(eq(members.id, memberId));
  if (own?.emergencyName && own.emergencyPhone) return own;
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
  return db.select({ event: events, attending: attendingCount, requested }).from(events).where(and(or(eq(events.leaderId, memberId), sql`exists (select 1 from json_each(events.co_leaders) where value = ${memberId})`), isNull(events.externalUrl), gt(events.startsAt, Date.now()))).orderBy(asc(events.startsAt));
}

/** Finished club events this person was on, newest first: as leader, co-leader or with a spot. */
export async function pastEvents(memberId: number) {
  const rows = await db
    .select({ event: events, leader: members })
    .from(events)
    .innerJoin(members, eq(members.id, events.leaderId))
    .where(and(
      eq(events.status, "approved"),
      isNull(events.externalUrl),
      lt(events.endsAt, Date.now()),
      or(
        eq(events.leaderId, memberId),
        sql`exists (select 1 from json_each(events.co_leaders) where value = ${memberId})`,
        sql`exists (select 1 from registrations r where r.event_id = events.id and r.member_id = ${memberId} and r.status = 'attending')`,
      ),
    ))
    .orderBy(desc(events.startsAt));
  const everyone = await allMembers();
  return rows.map(({ event, leader }) => ({ event, leaders: [leader, ...event.coLeaders.flatMap((id) => everyone.find((m) => m.id === id) ?? [])] }));
}

export async function pendingEvents(activities: ClubEvent["activity"][]) {
  if (!activities.length) return [];
  return db.select({ event: events, leader: members }).from(events).innerJoin(members, eq(members.id, events.leaderId))
    .where(and(eq(events.status, "pending"), isNull(events.externalUrl), inArray(events.activity, activities))).orderBy(asc(events.startsAt));
}

export const listMembers = () => db.select().from(members).where(eq(members.hidden, false)).orderBy(asc(members.firstName), asc(members.lastName));
export const listApplications = () => db.select().from(applications).orderBy(desc(applications.submittedAt));

export const allMembers = cache(() => db.select().from(members));

/** Keeps the sample requests in the future, the same way the sample events move. */
async function rollDemoOpenings(today: string) {
  const past = await db.select().from(openings).where(and(eq(openings.seeded, true), lt(openings.date, today)));
  if (!past.length) return;
  await db.transaction(async (tx) => {
    await tx.delete(openings).where(inArray(openings.id, past.map((o) => o.id)));
    for (const { memberId, activity, slot, date } of past) {
      let next = date;
      while (next < today) next = addDays(next, 7);
      await tx.insert(openings).values({ memberId, activity, slot, date: next, seeded: true }).onConflictDoNothing();
    }
  });
}

/** Every upcoming "open to go" request: who's in, whether leaders were called, and any trip that already covers it. */
// This is a public demo, so what someone typed stops showing after a day.
const details = (o: typeof openings.$inferSelect) =>
  o.detailsAt && o.detailsAt > Date.now() - 86_400_000 ? { place: o.place, level: o.level, note: o.note } : { place: "", level: 0, note: "" };

export const openSlots = cache(async () => {
  const today = pacificParts(Date.now()).date;
  await rollDemoOpenings(today);
  const [rows, calls, planned] = await Promise.all([
    db.select({ o: openings, m: members }).from(openings).innerJoin(members, eq(members.id, openings.memberId)).where(gte(openings.date, today)).orderBy(asc(openings.id)),
    db.select().from(leaderCalls).where(gte(leaderCalls.date, today)),
    db.select().from(events).where(and(inArray(events.status, ["approved", "pending"]), isNull(events.externalUrl), gt(events.startsAt, Date.now()))).orderBy(asc(events.startsAt)),
  ]);
  const called = new Map(calls.map((c) => [slotKey(c), c]));
  return groupOpenings(rows.map(({ o, m }) => ({ activity: o.activity, date: o.date, slot: o.slot, memberId: m.id, name: nameOf(m), hidden: m.hidden, ...details(o) }))).map((g) => {
    const call = called.get(slotKey(g));
    const event = planned.find((e) => {
      const start = pacificParts(e.startsAt);
      return e.activity === g.activity && start.date === g.date && inSlot(g.slot, start.time);
    });
    return { ...g, asked: g.rows.some((r) => r.place || r.level || r.note), calledAt: call?.sentAt ?? null, calledBy: call?.sentBy ?? null, event: event ?? null };
  });
});

/** Open to go requests this person could send on to leaders. */
export async function readyToCall(me: { id: number; leads: ActivityKey[]; headsGroups: GroupKey[] }) {
  return (await openSlots()).filter((s) => canCall(me, { activity: s.activity, count: s.rows.length, asked: s.asked, called: !!s.calledAt, covered: !!s.event })).length;
}

/** Calls waiting on this leader: their activity, sent by someone else, and no trip posted yet. */
export async function callsFor(me: { id: number; leads: ActivityKey[] }) {
  return (await openSlots()).filter((s) => s.calledAt && s.calledBy !== me.id && !s.event && me.leads.includes(s.activity));
}
