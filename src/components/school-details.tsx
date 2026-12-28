import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { BADGES } from "@/content/badges";
import { cycle, meetingLine, SCHOOL_INFO } from "@/content/school-info";
import { SCHOOLS, type School } from "@/content/schools";
import { db, schema } from "@/db";
import type { Member } from "@/db/schema";
import { ACTIVITIES, levelLabel } from "@/lib/activities";
import { CATEGORIES, membershipStatus } from "@/lib/membership";
import { formatFullDate, pacificParts } from "@/lib/pacific";
import { allMembers, pastEvents } from "@/lib/queries";
import { isOfficer, type Viewer } from "@/lib/viewer";
import { Person } from "./person";
import { ApplyForm, DecideButtons, WithdrawButton } from "./school-application";

const STATUS = { submitted: "Sent, waiting for an answer", accepted: "Accepted", declined: "Not this time" } as const;

/** What an application carries over from the profile. */
async function profileFacts(m: Member, slug: string) {
  const activity = SCHOOL_INFO[slug].activity;
  const level = levelLabel(activity, m.levels[activity] ?? null);
  const badges = (BADGES[m.id] ?? []).flatMap(([s, year]) => { const school = SCHOOLS.find((x) => x.slug === s); return school ? [`${school.name} ${year}`] : []; });
  return [
    ["Name", `${m.firstName} ${m.lastName}`],
    ["Membership", `${CATEGORIES[m.category].label}, ${membershipStatus(m.renewsOn, pacificParts(new Date().getTime()).date)}`],
    [`${ACTIVITIES[activity].label} level`, level ?? "None on profile"],
    ["Schools finished", badges.join(", ") || "None yet"],
    ["Past club events", String((await pastEvents(m.id)).length)],
  ];
}

function Facts({ rows }: { rows: string[][] }) {
  return <dl className="mt-2 text-sm">{rows.map(([k, v]) => <div key={k} className="flex flex-wrap gap-x-2"><dt className="font-semibold">{k}:</dt><dd>{v}</dd></div>)}</dl>;
}

/** Dates, meeting times, who leads it and the handbook. */
export async function SchoolSchedule({ slug, member }: { slug: string; member: Member | null }) {
  const info = SCHOOL_INFO[slug];
  const run = cycle(slug, pacificParts(new Date().getTime()).date);
  const director = (await allMembers()).find((m) => m.id === info.director);
  return (
    <section className="mt-8">
      <h2 className="text-2xl font-bold">Dates and times</h2>
      {run ? (
        <>
          <p className="mt-2"><span className="font-bold">Applications open:</span> {formatFullDate(run.opens)}</p>
          <p><span className="font-bold">Runs:</span> {formatFullDate(run.first)} to {formatFullDate(run.last)}</p>
          <ul className="mt-2 list-disc pl-5">{info.meets.map((m) => <li key={`${m.day}${m.what}`}>{meetingLine(m, info.dates?.everyWeeks)}</li>)}</ul>
          <p className="mt-2 text-sm text-muted">Meeting days and times are subject to change.</p>
        </>
      ) : <p className="mt-2 text-ink-soft">Not scheduled right now.</p>}
      {director && <p className="mt-4"><span className="font-bold">Led by:</span> {member ? <Link href={`/members/${director.id}`} className="hover:underline"><Person member={director} /></Link> : <Person member={{ ...director, id: undefined }} />}</p>}
      <Link href={`/schools/${slug}/handbook`} className="btn btn-outline mt-3">Read the handbook</Link>
    </section>
  );
}

/** The member's own application, and for the school's leader and officers, everyone else's. */
export async function SchoolApplications({ school, open, viewer }: { school: Pick<School, "name" | "minAge"> & { slug: string }; open: boolean; viewer: Viewer }) {
  const me = viewer.member;
  if (!me) return open ? <p className="mt-6"><Link href="/join" className="font-semibold text-brand-strong underline">Join the club</Link> to apply.</p> : null;
  const rows = await db.select().from(schema.schoolApplications).where(eq(schema.schoolApplications.school, school.slug)).orderBy(asc(schema.schoolApplications.submittedAt), asc(schema.schoolApplications.id));
  const mine = rows.find((r) => r.memberId === me.id);
  const reviews = isOfficer(viewer) || SCHOOL_INFO[school.slug].director === me.id;
  const people = reviews ? await allMembers() : [];
  const others = reviews ? await Promise.all(rows.flatMap((r) => { const m = people.find((p) => p.id === r.memberId); return m ? [{ r, m }] : []; }).map(async (x) => ({ ...x, facts: await profileFacts(x.m, school.slug) }))) : [];
  const lapsed = membershipStatus(me.renewsOn, pacificParts(new Date().getTime()).date) !== "current";
  const tooYoung = me.category === "junior" && school.minAge === "18";
  return (
    <>
      {(open || mine) && (
        <section className="card mt-8 p-5">
          <h2 className="text-2xl font-bold">Your application</h2>
          {mine ? <><p className="mt-2 font-medium">{STATUS[mine.status]}.</p><WithdrawButton slug={school.slug} /></>
            : lapsed ? <p className="mt-2">Renew your membership to apply.</p>
            : tooYoung ? <p className="mt-2">This school is for adults.</p>
            : <><p className="mt-2 text-ink-soft">From your profile, sent with your application:</p><Facts rows={await profileFacts(me, school.slug)} /><p className="mt-1 text-sm"><Link href="/profile" className="text-brand-strong underline">Update your profile</Link></p><ApplyForm slug={school.slug} /></>}
        </section>
      )}
      {reviews && (
        <section className="mt-8">
          <h2 className="text-2xl font-bold">Applications ({others.length})</h2>
          {others.length === 0 && <p className="mt-2 text-ink-soft">None yet.</p>}
          <ul className="mt-3 space-y-2">
            {others.map(({ r, m, facts }) => (
              <li key={r.id} className="card p-4">
                <Person member={m} />
                <Facts rows={facts.slice(1)} />
                {r.note && <p className="mt-2 text-ink-soft">“{r.note}”</p>}
                <p className="mt-2 mb-2 font-medium">{STATUS[r.status]}</p>
                <DecideButtons id={r.id} name={`${m.firstName} ${m.lastName}`} status={r.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
