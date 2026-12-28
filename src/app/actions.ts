"use server";

import { DAILY_REVEALS, overRevealLimit, phoneOnEvent, phoneOnProfile, validPhone } from "@/lib/phone";
import { fullName, nameOf } from "@/lib/names";
import { taggable } from "@/lib/taggable";
import { taggedIds } from "@/lib/mentions";
import { gt, and, asc, eq, gte, inArray, isNotNull, lt, ne, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { moveInLine, nextFromWaitlist } from "@/lib/waitlist";
import { ACTIVITIES, ACTIVITY_KEYS, activitiesFor, GROUPS, isLeading, KINDS, signUpStatus, type ActivityKey, type GroupKey, type KindKey, type Levels } from "@/lib/activities";
import { readWithRules } from "@/lib/ai/search-rules";
import { readWithModel } from "@/lib/ai/search";
import { sampleModeForced } from "@/lib/ai/sample-mode";
import { toQuery } from "@/lib/filters";
import { membershipStatus, ALL_INTERESTS, CATEGORIES, totalCents, validateApplication, type Application, type CategoryKey, type Errors } from "@/lib/membership";
import { canCall, leadersFor, OPENING_ACTIVITIES, SLOT_KEYS, slotKey, type Slot, type SlotKey, inSlot } from "@/lib/openings";
import { addDays, formatDate, pacificParts, pacificToMs } from "@/lib/pacific";
import { getRoster, allMembers, getEvent, openSlots, upcomingEvents } from "@/lib/queries";
import { isRole } from "@/lib/roles";
import { checkWaiver, onPaper, type WaiverInput } from "@/lib/waiver";
import { audience, followers, leadersOf, notify, unmuted, subscribers } from "@/lib/notify";
import { matchesProfile } from "@/lib/notify-rules";
import { push } from "@/lib/push";
import { canAddLeaders, canLead, canManage, canReview, getViewer, isOfficer } from "@/lib/viewer";

const { events, registrations, applications, members, aiCalls, openings, leaderCalls } = schema;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type Result = { ok: true; message?: string } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });
const today = () => pacificParts(Date.now()).date;
const id = z.number().int().positive();

export async function setRole(role: string) {
  if (!isRole(role)) return;
  (await cookies()).set("role", role, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 90 });
  refresh();
}

/* ---- Signing up ---- */

const countAttending = (tx: Tx, eventId: number) => tx.$count(registrations, and(eq(registrations.eventId, eventId), eq(registrations.status, "attending")));

/** Lets the event's leaders change who is next in line. */
export async function moveOnWaitlist(registrationId: number, direction: "up" | "down"): Promise<Result> {
  const viewer = await getViewer();
  if (!id.safeParse(registrationId).success || !["up", "down"].includes(direction)) return fail("That request can't be found.");
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [row] = await tx.select({ reg: registrations, event: events }).from(registrations).innerJoin(events, eq(events.id, registrations.eventId)).where(eq(registrations.id, registrationId));
    if (!row || !canManage(viewer, row.event)) return fail("Only this event's leaders can do that.");
    if (row.reg.status !== "waitlist") return fail("They're no longer on the waitlist.");
    const line = await tx.select({ id: registrations.id, signedUpAt: registrations.signedUpAt }).from(registrations)
      .where(and(eq(registrations.eventId, row.event.id), eq(registrations.status, "waitlist"))).orderBy(asc(registrations.signedUpAt), asc(registrations.id));
    for (const r of moveInLine(line, registrationId, direction)) await tx.update(registrations).set({ signedUpAt: r.signedUpAt }).where(eq(registrations.id, r.id));
    return { ok: true };
  });
  refresh();
  return result;
}

/** Gives free spots to the people next on the waitlist. */
async function fillFromWaitlist(tx: Tx, eventId: number, capacity: number, skipId?: number) {
  const free = capacity - (await countAttending(tx, eventId));
  if (free <= 0) return [];
  const waiting = await tx.select({ id: registrations.id, memberId: registrations.memberId, hostId: registrations.hostId }).from(registrations)
    .where(and(eq(registrations.eventId, eventId), eq(registrations.status, "waitlist"))).orderBy(asc(registrations.signedUpAt), asc(registrations.id));
  const going = await tx.select({ memberId: registrations.memberId }).from(registrations)
    .where(and(eq(registrations.eventId, eventId), inArray(registrations.status, ["attending", "leading"])));
  const next = nextFromWaitlist(waiting, free, skipId, new Set(going.map((g) => g.memberId)));
  for (const r of next) await tx.update(registrations).set({ status: "attending" }).where(eq(registrations.id, r.id));
  return next.map((r) => r.memberId);
}

/** Tells an event's leaders that someone signed up. */
async function tellLeaders(eventId: number, memberId: number | null, who: string, status: string) {
  const row = await getEvent(eventId);
  if (!row) return;
  const did = status === "requested" ? "asked to join" : status === "waitlist" ? "joined the waitlist for" : "signed up for";
  await notify(leadersOf(row.event), memberId, `${who} ${did} ${row.event.title}.`, `/events/${eventId}`, "leading");
}

/** Tells the people who moved off the waitlist. */
async function tellPromoted(eventId: number, memberIds: number[]) {
  if (!memberIds.length) return;
  const row = await getEvent(eventId);
  if (row) await notify(memberIds, null, `A spot opened up. You're now going to ${row.event.title}.`, `/events/${eventId}`, "changes");
}

// This is a public demo with no sign-in, so what visitors type is cleared out a day later.
const clearOldSignatures = () => db.update(registrations).set({ waiver: null }).where(sql`json_extract(${registrations.waiver}, '$.signedAt') < ${Date.now() - 86_400_000}`);

const guestsOf = (eventId: number, hostId: number) => and(eq(registrations.eventId, eventId), eq(registrations.hostId, hostId));

/** A guest only exists for the event they're on, so leaving it removes them altogether. */
async function removeGuests(tx: Tx, eventId: number, hostId: number) {
  const theirs = await tx.delete(registrations).where(guestsOf(eventId, hostId)).returning({ memberId: registrations.memberId });
  if (theirs.length) await tx.delete(members).where(inArray(members.id, theirs.map((g) => g.memberId)));
  return theirs.length;
}

/** A plus-one can't keep a spot their host no longer has. */
async function followHost(tx: Tx, eventId: number, hostId: number, status: "waitlist" | "declined") {
  const from = status === "declined" ? ["attending", "waitlist", "requested"] as const : ["attending"] as const;
  await tx.update(registrations).set({ status }).where(and(guestsOf(eventId, hostId), inArray(registrations.status, [...from])));
}

// This is a public demo with no sign-in, so what visitors type is cleared out a day later.
async function clearStaleGuests(tx: Tx) {
  const stale = await tx.select({ reg: registrations.id, member: members.id, eventId: events.id, capacity: events.capacity }).from(registrations)
    .innerJoin(members, eq(members.id, registrations.memberId)).innerJoin(events, eq(events.id, registrations.eventId))
    .where(and(isNotNull(members.guestContact), lt(registrations.signedUpAt, Date.now() - 86_400_000)));
  if (!stale.length) return;
  await tx.delete(registrations).where(inArray(registrations.id, stale.map((r) => r.reg)));
  await tx.delete(members).where(inArray(members.id, stale.map((r) => r.member)));
  for (const r of stale) await fillFromWaitlist(tx, r.eventId, r.capacity);
}

/** With a waiver, this signs up and signs in one step. */
export async function signUp(eventId: number, note: string, waiverInput: WaiverInput | null = null): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members can sign up. Join the club first.");
  if (!id.safeParse(eventId).success || typeof note !== "string") return fail("That event can't be found.");
  if (waiverInput && member.category === "junior") return fail("Under 18s sign on paper with a parent or guardian.");
  const checked = waiverInput ? checkWaiver(waiverInput, `${member.firstName} ${member.lastName}`, Date.now()) : null;
  if (checked && !checked.ok) return fail(checked.error);
  if (checked) await clearOldSignatures();
  let signedAs = "";
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || e.status !== "approved" || e.externalUrl) return fail("This event isn't open for sign-ups.");
    if (e.startsAt <= Date.now()) return fail("This event has already started.");
    if (isLeading(member.id, e)) return fail("You're leading this one, so you're already going.");
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    if (mine?.status === "declined") return fail("The leader declined your request for this event. Message them if something changed.");
    if (mine && mine.status !== "cancelled") return fail("You're already signed up.");
    const status = signUpStatus({ mode: e.mode, capacity: e.capacity, attending: await countAttending(tx, eventId) });
    const values = { status, note: note.trim().slice(0, 300), signedUpAt: Date.now(), ...(checked && !mine?.waiver ? { waiver: checked.waiver } : {}) };
    if (mine) await tx.update(registrations).set(values).where(eq(registrations.id, mine.id));
    else await tx.insert(registrations).values({ eventId, memberId: member.id, ...values });
    signedAs = status;
    return { ok: true };
  });
  if (signedAs) await tellLeaders(eventId, member.id, nameOf(member), signedAs);
  refresh();
  return result;
}

const Guest = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(60),
  lastName: z.string().trim().min(1, "Enter your last name.").max(60),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter an email address, like name@example.com.")),
  note: z.string().trim().max(300),
});

/** A non-member registering for an event that is open to the public. */
export async function signUpGuest(eventId: number, input: { firstName: string; lastName: string; email: string; note: string }, waiverInput: WaiverInput | null): Promise<Result> {
  if ((await getViewer()).member) return fail("You're a member, so use the member sign-up.");
  if (!id.safeParse(eventId).success) return fail("That event can't be found.");
  const parsed = Guest.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const g = parsed.data;
  const checked = waiverInput === null ? null : checkWaiver(waiverInput, `${g.firstName} ${g.lastName}`, Date.now());
  if (checked && !checked.ok) return fail(checked.error);
  const waiver = checked?.waiver ?? null;
  let signedAs = "";
  const result = await db.transaction(async (tx): Promise<Result> => {
    await clearStaleGuests(tx);
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || e.status !== "approved" || !e.isPublic || !e.openSignup) return fail("This event isn't open to the public.");
    if (e.startsAt <= Date.now()) return fail("This event has already started.");
    const [already] = await tx.select({ id: registrations.id }).from(registrations).innerJoin(members, eq(members.id, registrations.memberId))
      .where(and(eq(registrations.eventId, eventId), eq(members.guestContact, g.email)));
    if (already) return fail("That email is already registered for this event.");
    const status = signUpStatus({ mode: e.mode, capacity: e.capacity, attending: await countAttending(tx, eventId) });
    const [guest] = await tx.insert(members).values({
      firstName: g.firstName, lastName: g.lastName, category: "regular", joinedOn: today(), renewsOn: today(), hidden: true,
      interests: [], levels: {}, headsGroups: [], leads: [], guestContact: g.email,
    }).returning({ id: members.id });
    await tx.insert(registrations).values({ eventId, memberId: guest.id, status, note: g.note, signedUpAt: Date.now(), waiver });
    signedAs = status;
    const place = { attending: "You're registered.", requested: "Your request is with the leader.", waitlist: "You're on the waitlist.", declined: "", cancelled: "", leading: "" }[status];
    return { ok: true, message: `${place} ${waiver ? "Your waiver is signed." : "Sign the trip waiver on paper at the meeting spot."}` };
  });
  // The guest's name is typed by a visitor, so it stays on the roster and out of the notice.
  if (signedAs) await tellLeaders(eventId, null, "A guest", signedAs);
  refresh();
  return result;
}

/** A member bringing one guest to an event they've signed up for. The guest signs their own waiver from a private link. */
export async function addGuest(eventId: number, input: { firstName: string; lastName: string; email: string }): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success) return fail("Sign up for the event first.");
  if (member.category === "junior") return fail("Under 18s can't bring a guest.");
  const parsed = Guest.safeParse({ ...input, note: "" });
  if (!parsed.success) return fail(parsed.error.issues[0].message);
  const g = parsed.data;
  let added = "";
  const result = await db.transaction(async (tx): Promise<Result> => {
    await clearStaleGuests(tx);
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || e.status !== "approved" || e.externalUrl || e.startsAt <= Date.now()) return fail("This event isn't open for sign-ups.");
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    if (!mine || !["attending", "requested", "waitlist"].includes(mine.status)) return fail("Sign up for the event first.");
    if ((await tx.$count(registrations, guestsOf(eventId, member.id))) > 0) return fail("You've already added a guest to this event.");
    const [already] = await tx.select({ id: registrations.id }).from(registrations).innerJoin(members, eq(members.id, registrations.memberId))
      .where(and(eq(registrations.eventId, eventId), eq(members.guestContact, g.email)));
    if (already) return fail("That email is already registered for this event.");
    // A guest never gets ahead of their host.
    const status = mine.status === "attending" ? signUpStatus({ mode: e.mode, capacity: e.capacity, attending: await countAttending(tx, eventId) }) : mine.status;
    const [guest] = await tx.insert(members).values({
      firstName: g.firstName, lastName: g.lastName, category: "regular", joinedOn: today(), renewsOn: today(), hidden: true,
      interests: [], levels: {}, headsGroups: [], leads: [], guestContact: g.email,
    }).returning({ id: members.id });
    await tx.insert(registrations).values({ eventId, memberId: guest.id, status, signedUpAt: Date.now(), hostId: member.id, inviteToken: crypto.randomUUID() });
    added = status;
    const place = { attending: "Your guest has a spot.", requested: "Your guest's request is with the leader.", waitlist: "Your guest is on the waitlist.", declined: "", cancelled: "", leading: "" }[status];
    return { ok: true, message: `${place} Send them the waiver link below.` };
  });
  if (added) await tellLeaders(eventId, member.id, "A guest", added);
  refresh();
  return result;
}

export async function removeGuest(eventId: number): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success) return fail("You haven't added a guest to this event.");
  let promoted: number[] = [];
  await db.transaction(async (tx) => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || !(await removeGuests(tx, eventId, member.id))) return;
    promoted = await fillFromWaitlist(tx, eventId, e.capacity);
  });
  await tellPromoted(eventId, promoted);
  refresh();
  return { ok: true };
}

/** A guest signing from their private link. Knowing the link is what lets them. */
export async function signGuestWaiver(token: string, input: WaiverInput): Promise<Result> {
  if (!z.uuid().safeParse(token).success) return fail("This link doesn't work any more.");
  await clearOldSignatures();
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [row] = await tx.select({ reg: registrations, guest: members, event: events }).from(registrations)
      .innerJoin(members, eq(members.id, registrations.memberId)).innerJoin(events, eq(events.id, registrations.eventId))
      .where(eq(registrations.inviteToken, token));
    if (!row || row.reg.status === "declined" || row.event.status !== "approved" || row.event.startsAt <= Date.now()) return fail("This link doesn't work any more.");
    if (row.reg.waiver) return fail("This waiver is already signed.");
    const checked = checkWaiver(input, `${row.guest.firstName} ${row.guest.lastName}`, Date.now());
    if (!checked.ok) return fail(checked.error);
    await tx.update(registrations).set({ waiver: checked.waiver }).where(eq(registrations.id, row.reg.id));
    return { ok: true };
  });
  refresh();
  return result;
}

/** A member signing the trip waiver for an event they've signed up for, or are leading. */
export async function signWaiver(eventId: number, input: WaiverInput): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success) return fail("Sign up for the event first.");
  if (member.category === "junior") return fail("Under 18s sign on paper with a parent or guardian.");
  const checked = checkWaiver(input, `${member.firstName} ${member.lastName}`, Date.now());
  if (!checked.ok) return fail(checked.error);
  await clearOldSignatures();
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || e.status !== "approved" || e.startsAt <= Date.now()) return fail("This event isn't open for signing.");
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    const leading = isLeading(member.id, e);
    if (!leading && (!mine || mine.status === "cancelled" || mine.status === "declined")) return fail("Sign up for the event first.");
    if (mine?.waiver) return fail("You've already signed this one.");
    if (mine) await tx.update(registrations).set({ waiver: checked.waiver }).where(eq(registrations.id, mine.id));
    else await tx.insert(registrations).values({ eventId, memberId: member.id, status: "leading", signedUpAt: Date.now(), waiver: checked.waiver });
    return { ok: true };
  });
  refresh();
  return result;
}

/** The trip's own leader checking off, or un-checking, a waiver signed on paper, including their own. */
export async function recordPaperWaiver(eventId: number, memberId: number, received: boolean): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success || !id.safeParse(memberId).success || typeof received !== "boolean") return fail("That sign-up can't be found.");
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || !isLeading(member.id, e)) return fail("Only this trip's leader can record a paper waiver.");
    const [theirs] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, memberId)));
    const leader = isLeading(memberId, e);
    if (e.status !== "approved" || (!leader && theirs?.status !== "attending")) return fail("Only people who are going can be checked off.");
    const current = theirs?.waiver;
    // A signature given online is never overwritten or removed here.
    if (current && !onPaper(current)) return fail("There's already an online signature.");
    const waiver = received ? { method: "paper" as const, recordedBy: member.id, signedAt: Date.now() } : null;
    if (theirs) await tx.update(registrations).set({ waiver }).where(eq(registrations.id, theirs.id));
    else if (waiver) await tx.insert(registrations).values({ eventId, memberId, status: "leading", signedUpAt: Date.now(), waiver });
    return { ok: true };
  });
  refresh();
  return result;
}

export async function cancelSignUp(eventId: number): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success) return fail("You're not signed up for this event.");
  let promoted: number[] = [];
  let left = false;
  await db.transaction(async (tx) => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    if (!e || !mine || mine.status === "declined" || mine.status === "leading") return;
    await tx.update(registrations).set({ status: "cancelled" }).where(eq(registrations.id, mine.id));
    left = mine.status !== "cancelled";
    await removeGuests(tx, eventId, member.id);
    promoted = await fillFromWaitlist(tx, eventId, e.capacity);
  });
  if (left) {
    const row = await getEvent(eventId);
    if (row) await notify(leadersOf(row.event), member.id, `${nameOf(member)} gave up their spot on ${row.event.title}.`, `/events/${eventId}`, "leading");
  }
  await tellPromoted(eventId, promoted);
  refresh();
  return { ok: true };
}

export async function decideRequest(registrationId: number, decision: "attending" | "waitlist" | "declined"): Promise<Result> {
  const viewer = await getViewer();
  if (!id.safeParse(registrationId).success || !["attending", "waitlist", "declined"].includes(decision)) return fail("That request can't be found.");
  let told: { memberId: number; eventId: number; title: string } | null = null;
  let promoted: number[] = [];
  let eventId = 0;
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [row] = await tx.select({ reg: registrations, event: events }).from(registrations).innerJoin(events, eq(events.id, registrations.eventId)).where(eq(registrations.id, registrationId));
    if (!row || !canManage(viewer, row.event)) return fail("Only this event's leaders can do that.");
    if (row.reg.status === "cancelled") return fail("They've already cancelled.");
    if (row.reg.status === "leading") return fail("That's the trip's leader.");
    if (decision === "attending" && row.reg.hostId) {
      const host = await tx.$count(registrations, and(eq(registrations.eventId, row.event.id), eq(registrations.memberId, row.reg.hostId), inArray(registrations.status, ["attending", "leading"])));
      if (!host) return fail("Approve the member who invited them first.");
    }
    if (decision === "attending" && row.reg.status !== "attending" && (await countAttending(tx, row.event.id)) >= row.event.capacity) {
      return fail("The event is full. Raise the limit or put them on the waitlist.");
    }
    await tx.update(registrations).set({ status: decision }).where(eq(registrations.id, registrationId));
    if (row.reg.status !== decision) told = { memberId: row.reg.memberId, eventId: row.event.id, title: row.event.title };
    if (decision !== "attending") await followHost(tx, row.event.id, row.reg.memberId, decision);
    if (row.reg.status === "attending" && decision !== "attending") {
      eventId = row.event.id;
      promoted = await fillFromWaitlist(tx, eventId, row.event.capacity, registrationId);
    }
    return { ok: true };
  });
  if (told) {
    const t = told as { memberId: number; eventId: number; title: string };
    const what = { attending: "You're going to", waitlist: "You're on the waitlist for", declined: "The leader couldn't fit you on" }[decision];
    await notify([t.memberId], viewer.member?.id, `${what} ${t.title}.`, `/events/${t.eventId}`, "changes");
  }
  await tellPromoted(eventId, promoted);
  refresh();
  return result;
}

/* ---- Leaders ---- */

/** Someone who can be given a leading role: a listed adult member. */
async function assignable(memberId: number) {
  const [m] = await db.select().from(members).where(eq(members.id, memberId));
  return m && !m.guestContact && !m.hidden && m.category !== "junior" ? m : null;
}

export async function setCoLeader(eventId: number, memberId: number, add: boolean): Promise<Result> {
  const viewer = await getViewer();
  if (!id.safeParse(eventId).success || !id.safeParse(memberId).success || typeof add !== "boolean") return fail("That event can't be found.");
  const row = await getEvent(eventId);
  if (!row || !canAddLeaders(viewer, row.event)) return fail("Only the person who posted this, or the group leader, can change its leaders.");
  if (row.event.status === "cancelled" || row.event.startsAt <= Date.now()) return fail("This event can't be changed any more.");
  const person = add ? await assignable(memberId) : null;
  if (add && (!person || memberId === row.event.leaderId)) return fail("They can't be added as a leader.");
  const changed = await db.transaction(async (tx) => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (e.coLeaders.includes(memberId) === add) return false;
    await tx.update(events).set({ coLeaders: add ? [...e.coLeaders, memberId] : e.coLeaders.filter((x) => x !== memberId) }).where(eq(events.id, eventId));
    // Leaders don't take a spot, so adding one frees theirs. Removing one leaves them to sign up like anyone else.
    const theirs = and(eq(registrations.eventId, eventId), eq(registrations.memberId, memberId));
    if (add) {
      await tx.update(registrations).set({ status: "leading" }).where(theirs);
      await fillFromWaitlist(tx, eventId, e.capacity);
    } else await tx.update(registrations).set({ status: "cancelled" }).where(and(theirs, eq(registrations.status, "leading")));
    return true;
  });
  if (changed && add) await notify([memberId], viewer.member?.id, `You've been added to lead ${row.event.title}.`, `/events/${eventId}`, "leading");
  refresh();
  return { ok: true };
}

export async function setGroupHead(group: GroupKey, memberId: number, add: boolean): Promise<Result> {
  if (!isOfficer(await getViewer())) return fail("Only officers can change group leaders.");
  if (!Object.hasOwn(GROUPS, group) || !id.safeParse(memberId).success || typeof add !== "boolean") return fail("That group can't be found.");
  const [person] = await db.select().from(members).where(eq(members.id, memberId));
  if (!person || (add && !(await assignable(memberId)))) return fail("They can't lead a group.");
  const others = person.headsGroups.filter((g) => g !== group);
  await db.update(members).set({ headsGroups: add ? [...others, group] : others }).where(eq(members.id, memberId));
  refresh();
  return { ok: true };
}

/** A group leader choosing who leads trips for one of the group's activities. */
export async function setActivityLeader(activity: ActivityKey, memberId: number, add: boolean): Promise<Result> {
  const { member } = await getViewer();
  if (!OPENING_ACTIVITIES.includes(activity) || !id.safeParse(memberId).success || typeof add !== "boolean") return fail("That activity can't be found.");
  if (!member?.headsGroups.includes(ACTIVITIES[activity].group)) return fail("Only the group's leader can change its trip leaders.");
  const [person] = await db.select().from(members).where(eq(members.id, memberId));
  if (!person || (add && !(await assignable(memberId)))) return fail("They can't lead trips.");
  const others = person.leads.filter((a) => a !== activity);
  await db.update(members).set({ leads: add ? [...others, activity] : others }).where(eq(members.id, memberId));
  refresh();
  return { ok: true };
}

/* ---- Open to go ---- */

const SlotShape = z.object({
  activity: z.enum(OPENING_ACTIVITIES as [ActivityKey, ...ActivityKey[]]),
  date: z.iso.date(),
  slot: z.enum(SLOT_KEYS as [SlotKey, ...SlotKey[]]),
});

const DetailShape = z.object({
  place: z.string().trim().max(80).default(""),
  level: z.number().int().min(0).max(3).default(0),
  note: z.string().trim().max(300).default(""),
});

/** Adds a name. With a place, difficulty or note it's a request, and the group leader is told. */
export async function addOpening(input: Slot & { place?: string; level?: number; note?: string }): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Join the club to add your name.");
  const parsed = SlotShape.safeParse(input);
  if (!parsed.success || parsed.data.date < today() || parsed.data.date > addDays(today(), 90)) return fail("Choose a date in the next 90 days.");
  const more = DetailShape.safeParse(input);
  if (!more.success) return fail("Shorten what you typed and try again.");
  const s = parsed.data;
  const { place, note } = more.data;
  const level = ACTIVITIES[s.activity].levels ? more.data.level : 0;
  const asked = !!(place || level || note);
  const insert = db.insert(openings).values({ memberId: member.id, ...s, place, level, note, detailsAt: asked ? Date.now() : null });
  // Sending details again for your own name replaces them.
  const added = await (asked
    ? insert.onConflictDoUpdate({ target: [openings.memberId, openings.activity, openings.date, openings.slot], set: { place, level, note, detailsAt: Date.now() } })
    : insert.onConflictDoNothing()
  ).returning({ id: openings.id });
  if (added.length) {
    const others = (await openSlots()).find((o) => slotKey(o) === slotKey(s))?.rows.length ?? 1;
    await notify(await subscribers(`open:${slotKey(s)}`), member.id, `${others} people are now open to ${ACTIVITIES[s.activity].label.toLowerCase()} on ${formatDate(s.date)}.`, "/open");
  }
  await notify(taggedIds(note, await taggable()), member.id, `${nameOf(member)} tagged you in an Open to go request.`, "/open", "mentions");
  if (asked) {
    const heads = (await allMembers()).filter((m) => m.headsGroups.includes(ACTIVITIES[s.activity].group));
    await notify(heads.map((m) => m.id), member.id, `${nameOf(member)} asked for ${ACTIVITIES[s.activity].label.toLowerCase()} on ${formatDate(s.date)}.`, "/open", "leading");
  }
  refresh();
  if (!added.length) return fail("Your name is already on that one.");
  return asked ? { ok: true, message: "Request sent." } : { ok: true };
}

export async function removeOpening(input: Slot): Promise<Result> {
  const { member } = await getViewer();
  const parsed = SlotShape.safeParse(input);
  if (!member || !parsed.success) return fail("That request can't be found.");
  const s = parsed.data;
  await db.delete(openings).where(and(eq(openings.memberId, member.id), eq(openings.activity, s.activity), eq(openings.date, s.date), eq(openings.slot, s.slot)));
  await db.delete(schema.follows).where(and(eq(schema.follows.memberId, member.id), eq(schema.follows.kind, "on"), eq(schema.follows.target, `open:${slotKey(s)}`)));
  refresh();
  return { ok: true };
}

/** The group leader telling the activity's leaders that enough people want to go. */
export async function callLeaders(input: Slot): Promise<Result> {
  const { member } = await getViewer();
  const parsed = SlotShape.safeParse(input);
  if (!member || !parsed.success) return fail("That request can't be found.");
  const s = parsed.data;
  const found = (await openSlots()).find((o) => slotKey(o) === slotKey(s));
  if (!found || !canCall(member, { activity: s.activity, count: found.rows.length, asked: found.asked, called: !!found.calledAt, covered: !!found.event })) return fail("This one can't be sent right now.");
  const leaders = leadersFor(await allMembers(), s.activity, member.id);
  if (!leaders.length) return fail("Nobody else leads this activity yet.");
  const sent = await db.insert(leaderCalls).values({ ...s, sentBy: member.id, sentAt: Date.now() }).onConflictDoNothing().returning({ id: leaderCalls.id });
  if (sent.length) {
    const count = found.rows.length === 1 ? "1 person wants" : `${found.rows.length} people want`;
    await push(await unmuted(leaders.map((l) => l.id), "leading"), "Leaders wanted", `${count} ${ACTIVITIES[s.activity].label.toLowerCase()} on ${formatDate(s.date)}.`, "/lead");
    await notify(found.rows.map((r) => r.memberId), member.id, `Leaders were asked about ${ACTIVITIES[s.activity].label.toLowerCase()} on ${formatDate(s.date)}.`, "/open", "changes");
  }
  refresh();
  return { ok: true };
}

/* ---- Running events ---- */

const text = (max: number) => z.string().trim().max(max);
const optionalNumber = (max: number) => z.string().trim().transform((v, ctx) => {
  if (!v) return null;
  const n = Number(v);
  if (Number.isFinite(n) && n >= 0 && n <= max) return n;
  ctx.addIssue({ code: "custom", message: "Enter a number." });
  return z.NEVER;
});
const EventForm = z.object({
  title: text(100).min(3, "Give it a title."),
  activity: z.enum(ACTIVITY_KEYS as [ActivityKey, ...ActivityKey[]], "Choose an activity."),
  kind: z.enum(Object.keys(KINDS) as [KindKey, ...KindKey[]], "Choose a type."),
  level: z.enum(["", "1", "2", "3"], "Choose a difficulty."),
  startDate: z.string(), startTime: z.string(), endDate: z.string(), endTime: z.string(),
  area: text(60).min(2, "Enter the area, like Liberty Lake."),
  location: text(120).min(2, "Say where to meet."),
  miles: optionalNumber(500), gainFt: optionalNumber(20000),
  capacity: z.coerce.number("Enter a number.").int("Enter a whole number.").min(1, "At least 1.").max(200, "200 at most."),
  mode: z.enum(["open", "approval"]),
  description: text(2000).min(10, "Add a sentence or two about the day."),
  parking: text(300), permit: text(200), gear: text(1500),
});
export type EventFormState = { errors: Record<string, string>; message?: string };

async function tellReviewers(activity: ActivityKey, actorId: number, title: string, eventId: number) {
  const group = ACTIVITIES[activity].group;
  await notify((await allMembers()).filter((m) => m.headsGroups.includes(group)).map((m) => m.id), actorId, `${title} is waiting for your review.`, `/events/${eventId}`, "leading");
}

export async function saveEvent(_: EventFormState, form: FormData): Promise<EventFormState> {
  const viewer = await getViewer();
  const me = viewer.member;
  if (!me || (!canLead(viewer) && !form.get("id"))) return { errors: {}, message: "Only event leaders can post events." };

  const parsed = EventForm.safeParse(Object.fromEntries(form));
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
  const raw = (k: string) => String(form.get(k) ?? "");
  const startsAt = pacificToMs(raw("startDate"), raw("startTime"));
  const endsAt = pacificToMs(raw("endDate") || raw("startDate"), raw("endTime"));
  if (!startsAt) errors.startDate = "Choose a start date and time.";
  else if (startsAt <= Date.now()) errors.startDate = "Choose a start in the future.";
  if (!endsAt) errors.endTime = "Choose an end time.";
  else if (startsAt && endsAt <= startsAt) errors.endTime = "The end has to be after the start.";
  const rated = parsed.success && ACTIVITIES[parsed.data.activity].levels;
  if (rated && !parsed.data.level) errors.level = "Choose a difficulty.";
  if (form.get("signup") === "public" && form.get("view") !== "public") errors.signup = "If the public can register, they need to be able to view it too.";
  if (!parsed.success || Object.keys(errors).length || !startsAt || !endsAt) return { errors, message: "Check the highlighted fields." };

  const d = parsed.data;
  const values = {
    title: d.title, activity: d.activity, kind: d.kind, level: rated ? Number(d.level) : null, startsAt, endsAt, area: d.area, location: d.location,
    miles: d.miles === null ? null : Math.round(d.miles * 10), gainFt: d.gainFt === null ? null : Math.round(d.gainFt), capacity: d.capacity, mode: d.mode,
    isPublic: form.get("view") === "public", openSignup: form.get("signup") === "public", description: d.description, parking: d.parking, permit: d.permit, essentials: form.has("essentials"),
    gear: d.gear.split("\n").map((s) => s.trim().slice(0, 100)).filter(Boolean).slice(0, 20),
  };

  const editing = Number(form.get("id")) || null;
  let eventId: number;
  if (editing) {
    const current = await getEvent(editing);
    if (!current || !canManage(viewer, current.event)) return { errors: {}, message: "Only this event's leaders can change it." };
    if (current.event.status === "cancelled") return { errors: {}, message: "This event was cancelled. Duplicate it instead." };
    // Changing the activity moves it to another group, so that group has to look at it again.
    const moved = ACTIVITIES[d.activity].group !== ACTIVITIES[current.event.activity].group;
    if (d.activity !== current.event.activity && !activitiesFor(me).includes(d.activity)) return { errors: { activity: "You can't post this kind of event." }, message: "Check the highlighted fields." };
    const status = moved || current.event.status === "returned" ? "pending" : current.event.status;
    let promoted: number[] = [];
    await db.transaction(async (tx) => {
      // Only the poster decides about their own number; someone else editing leaves the choice alone.
      await tx.update(events).set({ ...values, status, ...(current.event.leaderId === me.id ? { showPhone: form.has("showPhone"), phoneSignupsOnly: form.has("phoneSignupsOnly") } : {}) }).where(eq(events.id, editing));
      promoted = await fillFromWaitlist(tx, editing, values.capacity);
    });
    eventId = editing;
    const e = current.event;
    const changed = e.startsAt !== values.startsAt || e.endsAt !== values.endsAt || e.location !== values.location || e.area !== values.area;
    if (status === "pending" && e.status !== "pending") await tellReviewers(d.activity, me.id, values.title, editing);
    if (status === "approved" && changed) await notify(await audience(e), me.id, `The time or place changed for ${values.title}.`, `/events/${editing}`, "changes");
    await tellPromoted(editing, promoted);
  } else {
    if (!activitiesFor(me).includes(d.activity)) return { errors: { activity: "You can't post this kind of event." }, message: "Check the highlighted fields." };
    const from = Number(form.get("duplicatedFrom")) || null;
    const [row] = await db.insert(events).values({ ...values, showPhone: form.has("showPhone"), phoneSignupsOnly: form.has("phoneSignupsOnly"), leaderId: me.id, status: "pending", duplicatedFrom: from }).returning({ id: events.id });
    eventId = row.id;
    await tellReviewers(d.activity, me.id, values.title, eventId);
  }
  redirect(`/events/${eventId}`);
}

export async function cancelEvent(eventId: number): Promise<Result> {
  const viewer = await getViewer();
  const row = await getEvent(eventId);
  if (!row || !canManage(viewer, row.event)) return fail("Only this event's leaders can cancel it.");
  const changed = await db.update(events).set({ status: "cancelled" }).where(and(eq(events.id, eventId), ne(events.status, "cancelled"))).returning({ id: events.id });
  if (changed.length) await notify(await audience(row.event), viewer.member?.id, `${row.event.title} was cancelled.`, `/events/${eventId}`, "changes");
  refresh();
  return { ok: true };
}

export async function reviewEvent(eventId: number, decision: "approved" | "returned", note: string): Promise<Result> {
  const viewer = await getViewer();
  const row = await getEvent(eventId);
  if (!row || !canReview(viewer, row.event)) return fail("Only the group's leader can review this.");
  if (row.event.status !== "pending") return fail("This one has already been reviewed.");
  if (decision !== "approved" && decision !== "returned") return fail("Choose approve or send back.");
  const reviewNote = String(note).trim().slice(0, 300);
  if (decision === "returned" && !reviewNote) return fail("Tell the leader what to change.");
  const changed = await db.update(events).set({ status: decision, reviewNote }).where(and(eq(events.id, eventId), eq(events.status, "pending"))).returning({ id: events.id });
  if (changed.length) {
    const { event: e } = row;
    const path = `/events/${eventId}`;
    await notify(leadersOf(e), viewer.member?.id, decision === "approved" ? `${e.title} was approved.` : `${e.title} was sent back for changes.`, path, "leading");
    if (decision === "approved") {
      const told = new Set(leadersOf(e));
      const following = (await followers("activity", e.activity)).filter((m) => !told.has(m));
      await notify(following, viewer.member?.id, `New ${ACTIVITIES[e.activity].label.toLowerCase()} event: ${e.title}.`, path);
      // Followers have just heard, so they aren't told a second time.
      const matched = (await allMembers()).filter((m) => !told.has(m.id) && !following.includes(m.id) && matchesProfile(m, e)).map((m) => m.id);
      await notify(matched, viewer.member?.id, `New event that matches your profile: ${e.title}.`, path, "matches");
      const start = pacificParts(e.startsAt);
      const slots = SLOT_KEYS.filter((k) => inSlot(k, start.time)).map((k) => `open:${slotKey({ activity: e.activity, date: start.date, slot: k })}`);
      await notify(await subscribers(...slots), viewer.member?.id, `A trip is on the calendar for a date you're open to: ${e.title}.`, path);
    }
  }
  refresh();
  return { ok: true };
}

/* ---- Profile ---- */

export async function saveProfile(input: { phone: string; displayName: string; bio: string; emergencyName: string; emergencyPhone: string; hidden: boolean; interests: string[]; levels: Record<string, number> }): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Visitors don't have a profile yet.");
  const ok = z.object({ phone: text(40), displayName: text(40), bio: text(300), emergencyName: text(120), emergencyPhone: text(40), hidden: z.boolean(), interests: z.array(z.string()), levels: z.record(z.string(), z.number()) }).safeParse(input);
  if (!ok.success) return fail("Keep the introduction under 300 characters.");
  const { emergencyName, emergencyPhone } = ok.data;
  if ((emergencyName || emergencyPhone) && (!emergencyName || emergencyPhone.replace(/\D/g, "").length < 10)) return fail("Give the emergency contact a name and a phone number with area code.");
  const displayName = ok.data.displayName.replace(/\s+/g, " ").trim();
  if (displayName.includes("@")) return fail("A display name can't contain @.");
  const taken = displayName && (await db.select().from(members)).some((m) => m.id !== member.id && [fullName(m), m.displayName].some((n) => n.toLowerCase() === displayName.toLowerCase()));
  if (taken) return fail("Someone else already goes by that name.");
  const { phone } = ok.data;
  if (!validPhone(phone)) return fail("Give your phone number with its area code, using only numbers and ( ) - . +");
  const levels: Levels = {};
  for (const k of ACTIVITY_KEYS) if (ACTIVITIES[k].levels && [1, 2, 3].includes(ok.data.levels[k])) levels[k] = ok.data.levels[k];
  await db.update(members).set({ phone, displayName, bio: ok.data.bio, emergencyName, emergencyPhone, hidden: ok.data.hidden, interests: ACTIVITY_KEYS.filter((k) => ok.data.interests.includes(k)), levels }).where(eq(members.id, member.id));
  refresh();
  return { ok: true, message: "Profile saved." };
}

export async function setProfileItem(item: string, hide: boolean): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Visitors don't have a profile yet.");
  const ok = z.string().regex(/^(photo|bio|phone|interests|badge:[a-z0-9-]+|trip:-?\d+)$/).safeParse(item);
  if (!ok.success) return fail("That can't be hidden.");
  const rest = member.hiddenItems.filter((x) => x !== item);
  await db.update(members).set({ hiddenItems: hide === true ? [...rest, item] : rest }).where(eq(members.id, member.id));
  refresh();
  return { ok: true };
}

export type PhoneResult = { ok: true; phone: string } | { ok: false; error: string };
const noPhone: PhoneResult = { ok: false, error: "That number isn't available." };

/** The last checks before a number is sent: a current membership, the daily limit, and a note of who asked. */
async function givePhone(viewer: { id: number; renewsOn: string }, ownerId: number, phone: string): Promise<PhoneResult> {
  if (viewer.id === ownerId) return { ok: true, phone };
  if (membershipStatus(viewer.renewsOn, today()) !== "current") return { ok: false, error: "Renew your membership to see phone numbers." };
  const { phoneReveals } = schema;
  const recent = (await db.select({ owner: phoneReveals.ownerId }).from(phoneReveals).where(and(eq(phoneReveals.viewerId, viewer.id), gt(phoneReveals.at, Date.now() - 86_400_000)))).map((r) => r.owner);
  if (overRevealLimit(recent, ownerId)) return { ok: false, error: `You've asked for ${DAILY_REVEALS} numbers today. Try again tomorrow.` };
  if (!recent.includes(ownerId)) await db.insert(phoneReveals).values({ viewerId: viewer.id, ownerId, at: Date.now() });
  return { ok: true, phone };
}

export async function revealPhone(memberId: number): Promise<PhoneResult> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(memberId).success) return noPhone;
  const [owner] = await db.select().from(members).where(eq(members.id, memberId));
  return owner && phoneOnProfile(member.id, owner) ? givePhone(member, owner.id, owner.phone) : noPhone;
}

export async function revealEventPhone(eventId: number): Promise<PhoneResult> {
  const { member } = await getViewer();
  const row = member && id.safeParse(eventId).success ? await getEvent(eventId) : null;
  if (!member || !row) return noPhone;
  const onTrip = isLeading(member.id, row.event) || (await getRoster(eventId)).some((r) => r.member.id === member.id && r.reg.status === "attending");
  return phoneOnEvent(member.id, row.event, row.leader, Date.now(), onTrip) ? givePhone(member, row.leader.id, row.leader.phone) : noPhone;
}

/* ---- Membership ---- */

/** Demo renewal: adds a year and takes no money. Refused once someone is more than a year ahead. */
export async function renewMembership(): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Visitors don't have a membership to renew.");
  const now = today();
  if (member.renewsOn > addDays(now, 365)) return fail("You're already paid more than a year ahead.");
  await db.update(members).set({ renewsOn: addDays(member.renewsOn > now ? member.renewsOn : now, 365) }).where(eq(members.id, member.id));
  refresh();
  return { ok: true, message: "Membership renewed for another year." };
}

const str = z.string().trim().max(200);
const ApplicationShape = z.object({
  firstName: str, lastName: str, email: str, phone: str, street: str, unit: str, city: str, state: str, zip: str, hideFromDirectory: z.boolean(), isNew: z.boolean(),
  category: z.enum(["", ...Object.keys(CATEGORIES)] as ["", ...CategoryKey[]]), birthDate: str, adultConfirmed: z.boolean(), proofConfirmed: z.boolean(), householdMember: str,
  conservation: str, learning: str, other: str, otherPurpose: str, interests: z.array(z.string()).max(50).transform((a) => ALL_INTERESTS.filter((i) => a.includes(i))),
  familyActivities: str, committees: str, acceptRelease: z.boolean(), acceptTerms: z.boolean(), acceptElectronic: z.boolean(), signature: str, guardianName: str, guardianSignature: str,
});
export type SubmitResult = { ok: true; totalCents: number } | { ok: false; errors: Errors; message: string };

export async function submitApplication(input: Application): Promise<SubmitResult> {
  const parsed = ApplicationShape.safeParse(input);
  if (!parsed.success) return { ok: false, errors: {}, message: "Something in the form couldn't be read. Check for very long answers." };
  const data = parsed.data;
  const errors = validateApplication(data, today());
  if (Object.keys(errors).length) return { ok: false, errors, message: "A few answers need another look." };
  // Only keep a birth date when the category depends on it.
  if (data.category !== "junior" && data.category !== "senior") data.birthDate = "";
  // This is a public demo with no sign-in, so what visitors type is cleared out a day later.
  await db.delete(applications).where(and(eq(applications.seeded, false), lt(applications.submittedAt, Date.now() - 86_400_000)));
  const cents = totalCents(data);
  await db.insert(applications).values({ data, totalCents: cents, submittedAt: Date.now() });
  return { ok: true, totalCents: cents };
}

export async function decideApplication(applicationId: number, decision: "approved" | "returned", note: string): Promise<Result> {
  if (!isOfficer(await getViewer())) return fail("Only officers can review applications.");
  if (!id.safeParse(applicationId).success || (decision !== "approved" && decision !== "returned")) return fail("That application can't be found.");
  const cleanNote = String(note).trim().slice(0, 300);
  if (decision === "returned" && !cleanNote) return fail("Say what's missing so they can fix it.");
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [row] = await tx.select().from(applications).where(eq(applications.id, applicationId));
    if (!row || row.status !== "submitted") return fail("This application has already been reviewed.");
    await tx.update(applications).set({ status: decision, note: cleanNote }).where(eq(applications.id, applicationId));
    if (decision === "approved" && row.data.category) {
      const now = today();
      const [y, rest] = [Number(now.slice(0, 4)), now.slice(4)];
      // A Feb 29 anniversary falls on Feb 28 in other years.
      const renewsOn = rest === "-02-29" ? `${y + 1}-02-28` : `${y + 1}${rest}`;
      await tx.insert(members).values({
        firstName: row.data.firstName, lastName: row.data.lastName, category: row.data.category, joinedOn: now, renewsOn, hidden: row.data.hideFromDirectory,
        interests: [], levels: {}, headsGroups: [], leads: [],
      });
    }
    return { ok: true };
  });
  refresh();
  return result;
}

/* ---- Plain-language search ---- */

export type AskResult = { ok: true; query: string; by: "ai" | "rules"; why?: "off" | "limit" | "unavailable"; notUsed: string[] } | { ok: false; error: string };
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT ?? 50);

export async function askSearch(input: string): Promise<AskResult> {
  const words = z.string().trim().min(3).max(300).safeParse(input);
  if (!words.success) return { ok: false, error: "Describe what you're looking for in a sentence, up to 300 characters." };
  const { member } = await getViewer();
  const areas = [...new Set((await upcomingEvents(!!member)).map((e) => e.area))].sort();
  const now = today();
  const rules = (why: "off" | "limit" | "unavailable"): AskResult => {
    const r = readWithRules(words.data, now, areas);
    return { ok: true, query: toQuery(r.filter), by: "rules", why, notUsed: r.notUsed };
  };

  if (sampleModeForced()) return rules("off");
  const dayAgo = Date.now() - 86_400_000;
  if ((await db.$count(aiCalls, and(eq(aiCalls.kind, "search"), gte(aiCalls.at, dayAgo)))) >= DAILY_LIMIT) return rules("limit");
  await db.insert(aiCalls).values({ kind: "search", at: Date.now() });
  const reading = await readWithModel(words.data, now, areas);
  if (!reading) return rules("unavailable");
  return { ok: true, query: toQuery(reading.filter), by: "ai", notUsed: reading.notUsed };
}
