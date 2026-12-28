"use server";

import { nameOf } from "@/lib/names";
import { and, eq, lt } from "drizzle-orm";
import { refresh } from "next/cache";
import { SCHOOL_INFO } from "@/content/school-info";
import { SCHOOLS } from "@/content/schools";
import { db, schema } from "@/db";
import { openSchools } from "@/lib/announcements";
import { membershipStatus } from "@/lib/membership";
import { notify } from "@/lib/notify";
import { pacificParts } from "@/lib/pacific";
import { getViewer, isOfficer } from "@/lib/viewer";
import type { Result } from "./actions";

const { schoolApplications: apps } = schema;
const fail = (error: string): Result => ({ ok: false, error });

export async function applyToSchool(slug: string, note: string): Promise<Result> {
  const { member } = await getViewer();
  const school = SCHOOLS.find((s) => s.slug === slug);
  if (!member || !school || typeof note !== "string") return fail("Only members can apply.");
  if (!(await openSchools()).includes(slug)) return fail("Applications aren't open.");
  if (membershipStatus(member.renewsOn, pacificParts(Date.now()).date) !== "current") return fail("Renew your membership first.");
  if (member.category === "junior" && school.minAge === "18") return fail("This school is for adults.");
  // This is a public demo, so what visitors type is cleared out a day later.
  await db.delete(apps).where(and(eq(apps.seeded, false), lt(apps.submittedAt, Date.now() - 86_400_000)));
  const added = await db.insert(apps).values({ school: slug, memberId: member.id, note: note.trim().slice(0, 500), submittedAt: Date.now() }).onConflictDoNothing().returning({ id: apps.id });
  if (added.length) await notify([SCHOOL_INFO[slug].director], member.id, `${nameOf(member)} applied to ${school.name}.`, `/schools/${slug}`, "leading");
  refresh();
  return added.length ? { ok: true, message: "Application sent." } : fail("You've already applied.");
}

export async function withdrawApplication(slug: string): Promise<Result> {
  const { member } = await getViewer();
  if (!member) return fail("Only members can apply.");
  await db.delete(apps).where(and(eq(apps.school, String(slug)), eq(apps.memberId, member.id)));
  refresh();
  return { ok: true };
}

export async function decideSchoolApplication(id: number, decision: "accepted" | "declined"): Promise<Result> {
  const viewer = await getViewer();
  if (!viewer.member || !Number.isInteger(id) || (decision !== "accepted" && decision !== "declined")) return fail("That application can't be found.");
  const [row] = await db.select().from(apps).where(eq(apps.id, id));
  const school = row && SCHOOLS.find((s) => s.slug === row.school);
  if (!row || !school) return fail("That application can't be found.");
  if (!isOfficer(viewer) && SCHOOL_INFO[row.school].director !== viewer.member.id) return fail("Only the school's leader can decide.");
  if (row.status !== decision) {
    await db.update(apps).set({ status: decision }).where(eq(apps.id, id));
    await notify([row.memberId], viewer.member.id, decision === "accepted" ? `You're accepted to ${school.name}.` : `${school.name} couldn't take you this time.`, `/schools/${row.school}`, "changes");
  }
  refresh();
  return { ok: true };
}
