// School meetings shaped like events, so the list and calendar can show and filter them together. Nothing is stored.
import { SCHOOL_INFO, sessions } from "@/content/school-info";
import { SCHOOLS } from "@/content/schools";
import type { EventRow } from "./filters";
import { addDays } from "./pacific";

export function schoolSessions(today: string, names: Map<number, string>): EventRow[] {
  const rows = SCHOOLS.flatMap((school) => {
    const info = SCHOOL_INFO[school.slug];
    return sessions(school.slug, today, addDays(today, 16 * 7)).map((s) => ({ school, info, s }));
  });
  // Far below zero, so these never collide with a stored event.
  return rows.map(({ school, info, s }, i) => ({
    id: -100_000 - i, school: school.slug, title: `${school.name}: ${s.meeting.what.toLowerCase()}`, activity: info.activity, kind: "clinic", level: null,
    startsAt: s.startsAt, endsAt: s.endsAt, area: s.meeting.where, location: s.meeting.where, description: school.about,
    // No sign-up here: students apply on the school's page.
    capacity: 0, attending: 0, mode: "approval", isPublic: true, leaderId: info.director, coLeaders: [], leaderName: names.get(info.director) ?? "a school director",
  }));
}
