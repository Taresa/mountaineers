"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { SCHOOLS } from "@/content/schools";
import { db, schema } from "@/db";
import { notify, subscribers } from "@/lib/notify";
import { isTopic, TOPICS } from "@/lib/notify-rules";
import { slotKey } from "@/lib/openings";
import { formatDate, pacificParts } from "@/lib/pacific";
import { getViewer, isOfficer } from "@/lib/viewer";
import type { Result } from "./actions";

const { follows, openings } = schema;
const fail = (error: string): Result => ({ ok: false, error });
const isSchool = (slug: string) => SCHOOLS.some((s) => s.slug === slug);

/** One notification switch: a topic, "school:all", "school:<slug>" or "open:<an Open to go request you are in>". */
export async function setTopic(target: string, on: boolean): Promise<Result> {
  const { member } = await getViewer();
  const school = typeof target === "string" && target.startsWith("school:") ? target.slice(7) : null;
  const slot = typeof target === "string" && target.startsWith("open:") ? target.slice(5) : null;
  const inSlot = !!slot && !!member && (await db.select().from(openings).where(eq(openings.memberId, member.id))).some((o) => slotKey(o) === slot);
  if (!member || typeof on !== "boolean" || !(isTopic(target) || school === "all" || (school && isSchool(school)) || inSlot)) return fail("Only members can change notifications.");
  // Topics that are on by default store the "no"; the rest store the "yes".
  const byDefault = isTopic(target) && TOPICS[target].byDefault;
  const row = { memberId: member.id, kind: byDefault ? ("off" as const) : ("on" as const), target };
  if (on !== byDefault) await db.insert(follows).values(row).onConflictDoNothing();
  else await db.delete(follows).where(and(eq(follows.memberId, row.memberId), eq(follows.kind, row.kind), eq(follows.target, target)));
  refresh();
  return { ok: true };
}

export async function setApplications(slug: string, open: boolean): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer.member || !isOfficer(viewer)) return fail("Only officers can open or close applications.");
  const school = SCHOOLS.find((s) => s.slug === slug);
  if (!school || typeof open !== "boolean") return fail("That school can't be found.");
  const isThis = and(eq(follows.kind, "applications"), eq(follows.target, slug));
  const was = (await db.$count(follows, isThis)) > 0;
  if (open && !was) {
    await db.insert(follows).values({ memberId: viewer.member.id, kind: "applications", target: slug });
    await notify(await subscribers("school:all", `school:${slug}`), viewer.member.id, `${school.name} is accepting applications.`, `/schools/${slug}`);
  } else if (!open) await db.delete(follows).where(isThis);
  refresh();
  return { ok: true };
}

/** A date announces the next election; an empty one takes the announcement down. */
export async function setElection(date: string): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer.member || !isOfficer(viewer)) return fail("Only officers can announce an election.");
  if (date !== "" && !(/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && date >= pacificParts(Date.now()).date)) return fail("Choose a date from today on.");
  await db.delete(follows).where(eq(follows.kind, "election"));
  if (date) {
    await db.insert(follows).values({ memberId: viewer.member.id, kind: "election", target: date });
    await notify(await subscribers("elections"), viewer.member.id, `A club election is coming up on ${formatDate(date)}.`, "/resources/leadership");
  }
  refresh();
  return { ok: true };
}
