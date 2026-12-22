"use server";

import { and, asc, eq, gte, inArray, isNotNull, lt, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { ACTIVITIES, ACTIVITY_KEYS, activitiesFor, KINDS, signUpStatus, type ActivityKey, type KindKey, type Levels } from "@/lib/activities";
import { readWithRules } from "@/lib/ai/search-rules";
import { readWithModel } from "@/lib/ai/search";
import { sampleModeForced } from "@/lib/ai/sample-mode";
import { toQuery } from "@/lib/filters";
import { ALL_INTERESTS, CATEGORIES, totalCents, validateApplication, type Application, type CategoryKey, type Errors } from "@/lib/membership";
import { pacificParts, pacificToMs } from "@/lib/pacific";
import { getEvent, upcomingEvents } from "@/lib/queries";
import { isRole } from "@/lib/roles";
import { checkWaiver, onPaper, type WaiverInput } from "@/lib/waiver";
import { canLead, canManage, canReview, getViewer, isOfficer } from "@/lib/viewer";

const { events, registrations, applications, members, aiCalls } = schema;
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

/** Gives free spots to the people who have waited longest. */
async function fillFromWaitlist(tx: Tx, eventId: number, capacity: number) {
  const free = capacity - (await countAttending(tx, eventId));
  if (free <= 0) return;
  const next = await tx.select({ id: registrations.id }).from(registrations)
    .where(and(eq(registrations.eventId, eventId), eq(registrations.status, "waitlist"))).orderBy(asc(registrations.signedUpAt), asc(registrations.id)).limit(free);
  for (const r of next) await tx.update(registrations).set({ status: "attending" }).where(eq(registrations.id, r.id));
}

export async function signUp(eventId: number, note: string): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members can sign up. Join the club first.");
  if (!id.safeParse(eventId).success || typeof note !== "string") return fail("That event can't be found.");
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || e.status !== "approved") return fail("This event isn't open for sign-ups.");
    if (e.startsAt <= Date.now()) return fail("This event has already started.");
    if (e.leaderId === member.id) return fail("You're leading this one, so you're already going.");
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    if (mine?.status === "declined") return fail("The leader declined your request for this event. Message them if something changed.");
    if (mine && mine.status !== "cancelled") return fail("You're already signed up.");
    const status = signUpStatus({ mode: e.mode, capacity: e.capacity, attending: await countAttending(tx, eventId) });
    const values = { status, note: note.trim().slice(0, 300), signedUpAt: Date.now() };
    if (mine) await tx.update(registrations).set(values).where(eq(registrations.id, mine.id));
    else await tx.insert(registrations).values({ eventId, memberId: member.id, ...values });
    return { ok: true };
  });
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
  const result = await db.transaction(async (tx): Promise<Result> => {
    // This is a public demo with no sign-in, so what visitors type is cleared out a day later.
    const stale = await tx.select({ reg: registrations.id, member: members.id, eventId: events.id, capacity: events.capacity }).from(registrations)
      .innerJoin(members, eq(members.id, registrations.memberId)).innerJoin(events, eq(events.id, registrations.eventId))
      .where(and(isNotNull(members.guestContact), lt(registrations.signedUpAt, Date.now() - 86_400_000)));
    if (stale.length) {
      await tx.delete(registrations).where(inArray(registrations.id, stale.map((r) => r.reg)));
      await tx.delete(members).where(inArray(members.id, stale.map((r) => r.member)));
      for (const r of stale) await fillFromWaitlist(tx, r.eventId, r.capacity);
    }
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
    const place = { attending: "You're registered.", requested: "Your request is with the leader.", waitlist: "You're on the waitlist.", declined: "", cancelled: "" }[status];
    return { ok: true, message: `${place} ${waiver ? "Your waiver is signed." : "Sign the trip waiver on paper at the meeting spot."}` };
  });
  refresh();
  return result;
}

/** A member signing the trip waiver for an event they've signed up for. */
export async function signWaiver(eventId: number, input: WaiverInput): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success) return fail("Sign up for the event first.");
  if (member.category === "junior") return fail("Under 18s sign on paper with a parent or guardian.");
  const checked = checkWaiver(input, `${member.firstName} ${member.lastName}`, Date.now());
  if (!checked.ok) return fail(checked.error);
  // This is a public demo with no sign-in, so what visitors type is cleared out a day later.
  await db.update(registrations).set({ waiver: null }).where(sql`json_extract(${registrations.waiver}, '$.signedAt') < ${Date.now() - 86_400_000}`);
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    if (!e || e.status !== "approved" || e.startsAt <= Date.now()) return fail("This event isn't open for signing.");
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    if (!mine || mine.status === "cancelled" || mine.status === "declined") return fail("Sign up for the event first.");
    if (mine.waiver) return fail("You've already signed this one.");
    await tx.update(registrations).set({ waiver: checked.waiver }).where(eq(registrations.id, mine.id));
    return { ok: true };
  });
  refresh();
  return result;
}

/** The trip's own leader checking off, or un-checking, a waiver signed on paper. */
export async function recordPaperWaiver(registrationId: number, received: boolean): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(registrationId).success || typeof received !== "boolean") return fail("That sign-up can't be found.");
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [row] = await tx.select({ reg: registrations, event: events }).from(registrations).innerJoin(events, eq(events.id, registrations.eventId)).where(eq(registrations.id, registrationId));
    if (!row || row.event.leaderId !== member.id) return fail("Only this trip's leader can record a paper waiver.");
    if (row.event.status !== "approved" || row.reg.status !== "attending") return fail("Only people who are going can be checked off.");
    const current = row.reg.waiver;
    // A signature given online is never overwritten or removed here.
    if (current && !onPaper(current)) return fail("They've already signed online.");
    await tx.update(registrations).set({ waiver: received ? { method: "paper", recordedBy: member.id, signedAt: Date.now() } : null }).where(eq(registrations.id, registrationId));
    return { ok: true };
  });
  refresh();
  return result;
}

export async function cancelSignUp(eventId: number): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !id.safeParse(eventId).success) return fail("You're not signed up for this event.");
  await db.transaction(async (tx) => {
    const [e] = await tx.select().from(events).where(eq(events.id, eventId));
    const [mine] = await tx.select().from(registrations).where(and(eq(registrations.eventId, eventId), eq(registrations.memberId, member.id)));
    if (!e || !mine || mine.status === "declined") return;
    await tx.update(registrations).set({ status: "cancelled" }).where(eq(registrations.id, mine.id));
    await fillFromWaitlist(tx, eventId, e.capacity);
  });
  refresh();
  return { ok: true };
}

export async function decideRequest(registrationId: number, decision: "attending" | "waitlist" | "declined"): Promise<Result> {
  const viewer = await getViewer();
  if (!id.safeParse(registrationId).success || !["attending", "waitlist", "declined"].includes(decision)) return fail("That request can't be found.");
  const result = await db.transaction(async (tx): Promise<Result> => {
    const [row] = await tx.select({ reg: registrations, event: events }).from(registrations).innerJoin(events, eq(events.id, registrations.eventId)).where(eq(registrations.id, registrationId));
    if (!row || !canManage(viewer, row.event)) return fail("Only this event's leaders can do that.");
    if (row.reg.status === "cancelled") return fail("They've already cancelled.");
    if (decision === "attending" && row.reg.status !== "attending" && (await countAttending(tx, row.event.id)) >= row.event.capacity) {
      return fail("The event is full. Raise the limit or put them on the waitlist.");
    }
    await tx.update(registrations).set({ status: decision }).where(eq(registrations.id, registrationId));
    return { ok: true };
  });
  refresh();
  return result;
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

export async function saveEvent(_: EventFormState, form: FormData): Promise<EventFormState> {
  const viewer = await getViewer();
  const me = viewer.member;
  if (!me || !canLead(viewer)) return { errors: {}, message: "Only event leaders can post events." };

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
    await db.transaction(async (tx) => {
      await tx.update(events).set({ ...values, status }).where(eq(events.id, editing));
      await fillFromWaitlist(tx, editing, values.capacity);
    });
    eventId = editing;
  } else {
    if (!activitiesFor(me).includes(d.activity)) return { errors: { activity: "You can't post this kind of event." }, message: "Check the highlighted fields." };
    const from = Number(form.get("duplicatedFrom")) || null;
    const [row] = await db.insert(events).values({ ...values, leaderId: me.id, status: "pending", duplicatedFrom: from }).returning({ id: events.id });
    eventId = row.id;
  }
  redirect(`/events/${eventId}`);
}

export async function cancelEvent(eventId: number): Promise<Result> {
  const viewer = await getViewer();
  const row = await getEvent(eventId);
  if (!row || !canManage(viewer, row.event)) return fail("Only this event's leaders can cancel it.");
  await db.update(events).set({ status: "cancelled" }).where(eq(events.id, eventId));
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
  await db.update(events).set({ status: decision, reviewNote }).where(and(eq(events.id, eventId), eq(events.status, "pending")));
  refresh();
  return { ok: true };
}

/* ---- Profile ---- */

export async function saveProfile(input: { bio: string; hidden: boolean; interests: string[]; levels: Record<string, number> }): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Visitors don't have a profile yet.");
  const ok = z.object({ bio: text(300), hidden: z.boolean(), interests: z.array(z.string()), levels: z.record(z.string(), z.number()) }).safeParse(input);
  if (!ok.success) return fail("Keep the introduction under 300 characters.");
  const levels: Levels = {};
  for (const k of ACTIVITY_KEYS) if (ACTIVITIES[k].levels && [1, 2, 3].includes(ok.data.levels[k])) levels[k] = ok.data.levels[k];
  await db.update(members).set({ bio: ok.data.bio, hidden: ok.data.hidden, interests: ACTIVITY_KEYS.filter((k) => ok.data.interests.includes(k)), levels }).where(eq(members.id, member.id));
  refresh();
  return { ok: true, message: "Profile saved." };
}

/* ---- Membership ---- */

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
  if ((await db.$count(aiCalls, gte(aiCalls.at, dayAgo))) >= DAILY_LIMIT) return rules("limit");
  await db.insert(aiCalls).values({ kind: "search", at: Date.now() });
  const reading = await readWithModel(words.data, now, areas);
  if (!reading) return rules("unavailable");
  return { ok: true, query: toQuery(reading.filter), by: "ai", notUsed: reading.notUsed };
}
