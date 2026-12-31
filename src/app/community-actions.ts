"use server";

import { nameOf } from "@/lib/names";
import { and, eq, gt, gte, inArray, isNotNull, lt, sum } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";
import { GOALS } from "@/content/goals";
import { db, schema } from "@/db";
import { fileType, IMAGE_TYPES, MAX_FILE, safeName } from "@/lib/files";
import { AVATAR_SPACE, MAX_AVATAR } from "@/lib/avatars";
import { activityOf, inSpokaneArea, kindOf } from "@/lib/import/parse";
import { readSources, type SourceReport } from "@/lib/import/run";
import { pacificParts } from "@/lib/pacific";
import { spaceAccess } from "@/lib/spaces";
import { getViewer, isOfficer } from "@/lib/viewer";
import type { Result } from "./actions";
import { isActivity } from "@/lib/activities";
import { isAutomatic, isGroup } from "@/lib/groups";
import { audience, notify } from "@/lib/notify";
import { taggedIds } from "@/lib/mentions";
import { taggable } from "@/lib/taggable";

const { posts, uploads, goalVolunteers, events, aiCalls, groupMembers, follows, notifications } = schema;
const fail = (error: string): Result => ({ ok: false, error });
const id = z.number().int().positive();
const DAY = 86_400_000;
const MAX_STORED = 30 * 1024 * 1024;

// This is a public demo with no sign-in, so what visitors add is cleared out a day later.
async function clearOld() {
  const before = Date.now() - DAY;
  await db.delete(posts).where(and(eq(posts.seeded, false), lt(posts.createdAt, before)));
  await db.delete(uploads).where(lt(uploads.createdAt, before));
  await db.delete(goalVolunteers).where(and(eq(goalVolunteers.seeded, false), lt(goalVolunteers.createdAt, before)));
}

/* ---- Event and school spaces ---- */

export async function addPost(space: string, body: string, name = ""): Promise<Result> {
  const viewer = await getViewer();
  if (!(await spaceAccess(String(space), viewer))?.chat) return fail("You can't post here.");
  const text = z.string().trim().min(1).max(500).safeParse(body);
  if (!text.success) return fail("Write a message of up to 500 characters.");
  const guest = viewer.member ? null : z.string().trim().min(1).max(40).safeParse(name);
  if (guest && !guest.success) return fail("Add your name, up to 40 characters.");
  await clearOld();
  const today = gt(posts.createdAt, Date.now() - DAY);
  if ((await db.$count(posts, today)) >= 500 || (guest && (await db.$count(posts, and(today, isNotNull(posts.guestName)))) >= 100)) return fail("The demo has had enough messages for today.");
  const [post] = await db.insert(posts).values({ space, memberId: viewer.member?.id ?? null, guestName: guest?.data ?? null, body: text.data, createdAt: Date.now() }).returning({ id: posts.id });
  const me = viewer.member;
  const author = me ? nameOf(me) : `${guest!.data} (a visitor)`;
  await notify(taggedIds(text.data, await taggable()), me?.id, `${author} tagged you in a message.`, `/messages/${post.id}`, "mentions");
  if (space.startsWith("event:")) await tellFollowers(Number(space.slice(6)), viewer.member?.id ?? null);
  refresh();
  return { ok: true };
}

export async function addUpload(space: string, form: FormData): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer.member || !(await spaceAccess(String(space), viewer))?.upload) return fail("Only members can share here.");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Choose a file.");
  if (file.size > MAX_FILE) return fail("Files can be up to 2 MB.");
  const data = Buffer.from(await file.arrayBuffer());
  const type = fileType(file.name, data);
  if (!type) return fail("Share a picture, PDF, text, CSV or GPX file.");
  await clearOld();
  const [{ total }] = await db.select({ total: sum(uploads.size) }).from(uploads);
  if (Number(total ?? 0) + data.length > MAX_STORED) return fail("The demo's file space is full. It empties within a day.");
  await db.insert(uploads).values({ space, memberId: viewer.member.id, name: safeName(file.name), type, size: data.length, data, createdAt: Date.now() });
  refresh();
  return { ok: true };
}

export async function setAvatar(form: FormData): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members have a profile.");
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return fail("Choose a picture.");
  if (file.size > MAX_AVATAR) return fail("That picture is too large.");
  const data = Buffer.from(await file.arrayBuffer());
  const type = fileType(file.name, data);
  if (!type || !IMAGE_TYPES.includes(type)) return fail("Choose a JPEG, PNG or WebP picture.");
  await clearOld();
  const [{ total }] = await db.select({ total: sum(uploads.size) }).from(uploads);
  if (Number(total ?? 0) + data.length > MAX_STORED) return fail("The demo's file space is full. It empties within a day.");
  const space = `${AVATAR_SPACE}${member.id}`;
  await db.transaction(async (tx) => {
    await tx.delete(uploads).where(eq(uploads.space, space));
    await tx.insert(uploads).values({ space, memberId: member.id, name: "profile", type, size: data.length, data, createdAt: Date.now() });
  });
  refresh();
  return { ok: true, message: "Picture saved." };
}

export async function removeAvatar(): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members have a profile.");
  await db.delete(uploads).where(eq(uploads.space, `${AVATAR_SPACE}${member.id}`));
  refresh();
  return { ok: true };
}

export async function removeFromSpace(kind: "post" | "upload", itemId: number): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer.member || !id.safeParse(itemId).success || (kind !== "post" && kind !== "upload")) return fail("That can't be found.");
  const table = kind === "post" ? posts : uploads;
  const [item] = await db.select({ space: table.space, memberId: table.memberId }).from(table).where(eq(table.id, itemId));
  const access = item && (await spaceAccess(item.space, viewer));
  if (!access || (item.memberId !== viewer.member.id && !access.moderator)) return fail("You can only remove your own.");
  await db.delete(table).where(eq(table.id, itemId));
  refresh();
  return { ok: true };
}

/** One unread "new message" notice per person per event, so a lively chat doesn't flood them. */
async function tellFollowers(eventId: number, authorId: number | null) {
  const [e] = await db.select().from(events).where(eq(events.id, eventId));
  if (!e) return;
  const body = `New message on ${e.title}.`;
  const path = `/events/${eventId}`;
  const waiting = new Set((await db.select({ id: notifications.memberId }).from(notifications).where(and(eq(notifications.path, path), eq(notifications.body, body), eq(notifications.read, false)))).map((r) => r.id));
  await notify((await audience(e)).filter((m) => !waiting.has(m)), authorId, body, path, "changes");
}

/* ---- Groups, following and notices ---- */

export async function setGroupMembership(group: string, join: boolean): Promise<Result> {
  const { member } = await getViewer();
  if (!member || !isGroup(group) || typeof join !== "boolean") return fail("Only members can join groups.");
  if (isAutomatic(group)) return fail("Every member is in this group.");
  if (join) await db.insert(groupMembers).values({ group, memberId: member.id }).onConflictDoNothing();
  else await db.delete(groupMembers).where(and(eq(groupMembers.group, group), eq(groupMembers.memberId, member.id)));
  refresh();
  return { ok: true };
}

export async function setFollow(kind: "activity" | "event", target: string, on: boolean): Promise<Result> {
  const { member } = await getViewer();
  if (!member || typeof on !== "boolean" || typeof target !== "string") return fail("Only members can follow.");
  const known = kind === "activity" ? isActivity(target) : kind === "event" && /^\d{1,9}$/.test(target) && (await db.$count(events, eq(events.id, Number(target)))) > 0;
  if (!known) return fail("That can't be found.");
  if (on) await db.insert(follows).values({ memberId: member.id, kind, target }).onConflictDoNothing();
  else await db.delete(follows).where(and(eq(follows.memberId, member.id), eq(follows.kind, kind), eq(follows.target, target)));
  refresh();
  return { ok: true };
}

export async function markAllRead(): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members have notifications.");
  await db.update(notifications).set({ read: true }).where(eq(notifications.memberId, member.id));
  refresh();
  return { ok: true };
}

/* ---- Goals ---- */

export async function volunteer(goal: string, role: string, note: string): Promise<Result> {
  const { member } = await getViewer();
  const g = GOALS.find((x) => x.slug === goal);
  if (!member || !g) return fail("Only members can offer to help.");
  if (!g.roles.includes(role)) return fail("Choose how you'd like to help.");
  await clearOld();
  const values = { role, note: String(note).trim().slice(0, 300), createdAt: Date.now() };
  await db.insert(goalVolunteers).values({ goal, memberId: member.id, ...values }).onConflictDoUpdate({ target: [goalVolunteers.goal, goalVolunteers.memberId], set: values });
  refresh();
  return { ok: true, message: "Thank you. The officers can see your offer." };
}

export async function withdraw(goal: string): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members can do that.");
  await db.delete(goalVolunteers).where(and(eq(goalVolunteers.goal, String(goal)), eq(goalVolunteers.memberId, member.id)));
  refresh();
  return { ok: true };
}

/* ---- Events from partner organizations ---- */

export type CheckResult = { ok: false; error: string } | { ok: true; report: SourceReport[] };

export async function checkPartners(): Promise<CheckResult> {
  const viewer = await getViewer();
  if (!isOfficer(viewer)) return { ok: false, error: "Only officers can bring in events." };
  if (await db.$count(aiCalls, and(eq(aiCalls.kind, "import-run"), gte(aiCalls.at, Date.now() - 600_000)))) return { ok: false, error: "They were checked in the last 10 minutes. Try again later." };
  await db.insert(aiCalls).values({ kind: "import-run", at: Date.now() });
  const results = await readSources();
  const report: SourceReport[] = [];
  for (const { source, result } of results) {
    if (typeof result === "string") {
      report.push({ name: source.name, added: 0, note: result });
      continue;
    }
    const soon = result.filter((l) => (!source.wide || inSpokaneArea(l)) && l.startsAt > Date.now() && l.startsAt < Date.now() + 120 * DAY);
    let added = 0;
    for (const l of soon) {
      const rows = await db.insert(events).values({
        title: l.title, activity: activityOf(`${l.title} ${l.description}`), kind: kindOf(l.title, l.startsAt, l.endsAt), level: null, startsAt: l.startsAt, endsAt: l.endsAt,
        area: l.area, location: l.area, capacity: 0, mode: "open", isPublic: true, description: l.description, gear: [], leaderId: viewer.member!.id, status: "pending",
        // Several events can share one page, so those are told apart by date and title.
        externalUrl: l.url === source.events ? `${l.url}#${pacificParts(l.startsAt).date}-${encodeURIComponent(l.title.slice(0, 40))}` : l.url,
        sourceName: source.name,
      }).onConflictDoNothing().returning({ id: events.id });
      added += rows.length;
      // Already listed: take their current date and time.
      if (!rows.length) await db.update(events).set({ startsAt: l.startsAt, endsAt: l.endsAt }).where(and(eq(events.externalUrl, l.url === source.events ? `${l.url}#${pacificParts(l.startsAt).date}-${encodeURIComponent(l.title.slice(0, 40))}` : l.url), inArray(events.status, ["pending", "approved"])));
    }
    report.push({ name: source.name, added, note: soon.length ? `${soon.length} upcoming, ${added} new` : "Nothing upcoming." });
  }
  refresh();
  return { ok: true, report };
}

/** Publishes or removes listings. Removed ones are kept as cancelled so they don't come back. */
export async function decideListings(ids: number[], publish: boolean): Promise<Result> {
  if (!isOfficer(await getViewer())) return fail("Only officers can do that.");
  const parsed = z.array(id).min(1).max(500).safeParse(ids);
  if (!parsed.success || typeof publish !== "boolean") return fail("Nothing to change.");
  const external = (await db.select({ id: events.id, url: events.externalUrl }).from(events).where(inArray(events.id, parsed.data))).filter((e) => e.url).map((e) => e.id);
  if (external.length) await db.update(events).set({ status: publish ? "approved" : "cancelled" }).where(inArray(events.id, external));
  refresh();
  return { ok: true };
}
