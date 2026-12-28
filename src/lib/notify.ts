// In-app notices, with a phone or desktop alert when OneSignal is set up.
import { APP_NAME } from "./brand";
import { and, eq, inArray, isNotNull, lt } from "drizzle-orm";
import { db, schema } from "@/db";
import type { ClubEvent } from "@/db/schema";
import { recipients, type Topic } from "./notify-rules";
import { push } from "./push";

const { notifications, follows, registrations, members } = schema;

/** Leaves out anyone who switched this kind of notice off. */
export async function unmuted(memberIds: number[], topic: Topic): Promise<number[]> {
  const off = new Set((await db.select({ id: follows.memberId }).from(follows).where(and(eq(follows.kind, "off"), eq(follows.target, topic)))).map((r) => r.id));
  return memberIds.filter((id) => !off.has(id));
}

/** Everyone who switched on any of these: "elections", "school:rock-school", "school:all". */
export async function subscribers(...targets: string[]): Promise<number[]> {
  return (await db.select({ id: follows.memberId }).from(follows).where(and(eq(follows.kind, "on"), inArray(follows.target, targets)))).map((r) => r.id);
}

/** Never fails the action that asked for it. */
export async function notify(memberIds: (number | null | undefined)[], actorId: number | null | undefined, body: string, path: string, topic?: Topic): Promise<void> {
  try {
    const guests = await db.select({ id: members.id }).from(members).where(isNotNull(members.guestContact));
    const all = recipients(memberIds, actorId, new Set(guests.map((g) => g.id)));
    const to = topic ? await unmuted(all, topic) : all;
    if (!to.length) return;
    // This is a public demo, so notices people trigger are cleared out a day later.
    await db.delete(notifications).where(and(eq(notifications.seeded, false), lt(notifications.createdAt, Date.now() - 86_400_000)));
    await db.insert(notifications).values(to.map((memberId) => ({ memberId, body, path, createdAt: Date.now() })));
    // Fixed wording: anyone on the demo can type an event title, and alerts leave the app.
    await push(to, APP_NAME, "You have a new notification.", "/notifications");
  } catch (e) {
    console.error(`Notice not saved: ${e instanceof Error ? e.message : "unknown error"}`);
  }
}

export async function followers(kind: "activity" | "event", target: string): Promise<number[]> {
  return (await db.select({ id: follows.memberId }).from(follows).where(and(eq(follows.kind, kind), eq(follows.target, target)))).map((r) => r.id);
}

/** The person who posted it and any co-leaders. */
export const leadersOf = (e: Pick<ClubEvent, "leaderId" | "coLeaders">) => [e.leaderId, ...e.coLeaders];

/** Everyone who wants an event's updates: leaders, people signed up or waiting, and followers. */
export async function audience(e: Pick<ClubEvent, "id" | "leaderId" | "coLeaders">): Promise<number[]> {
  const signed = await db.select({ id: registrations.memberId }).from(registrations)
    .where(and(eq(registrations.eventId, e.id), inArray(registrations.status, ["attending", "waitlist", "requested"])));
  return [...leadersOf(e), ...signed.map((r) => r.id), ...(await followers("event", String(e.id)))];
}
