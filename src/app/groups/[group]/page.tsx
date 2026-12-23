import type { Metadata } from "next";
import { and, asc, eq, gt, inArray, isNull } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FollowButton, JoinButton } from "@/components/follow-buttons";
import { NotForYou } from "@/components/not-for-you";
import { Person } from "@/components/person";
import { Space } from "@/components/space";
import { GROUP_ABOUT } from "@/content/groups";
import { db, schema } from "@/db";
import { ACTIVITIES, GROUPS } from "@/lib/activities";
import { activitiesIn, inGroup, isAutomatic, isGroup } from "@/lib/groups";
import { formatDay, formatTime } from "@/lib/pacific";
import { listMembers } from "@/lib/queries";
import { joinedGroups, spaceAccess } from "@/lib/spaces";
import { getViewer } from "@/lib/viewer";

export async function generateMetadata({ params }: PageProps<"/groups/[group]">): Promise<Metadata> {
  const { group } = await params;
  return { title: isGroup(group) ? `${GROUPS[group]} group` : "Not found" };
}

export default async function GroupPage({ params, searchParams }: PageProps<"/groups/[group]">) {
  const { group } = await params;
  if (!isGroup(group)) notFound();
  const fileQuery = String((await searchParams).q ?? "").trim().slice(0, 60);
  const viewer = await getViewer();
  const me = viewer.member;
  if (!me) return <NotForYou who="Members" what="see activity groups" />;
  const { events, groupMembers, follows } = schema;
  const activities = activitiesIn(group);
  const [joined, access, everyone, rows, coming, mine] = await Promise.all([
    joinedGroups(me.id),
    spaceAccess(`group:${group}`, viewer),
    listMembers(),
    db.select({ id: groupMembers.memberId }).from(groupMembers).where(eq(groupMembers.group, group)),
    db.select().from(events).where(and(eq(events.status, "approved"), inArray(events.activity, activities), gt(events.startsAt, new Date().getTime()), isNull(events.externalUrl))).orderBy(asc(events.startsAt)).limit(5),
    db.select({ target: follows.target }).from(follows).where(and(eq(follows.memberId, me.id), eq(follows.kind, "activity"))),
  ]);
  const ids = new Set(rows.map((r) => r.id));
  const members = everyone.filter((m) => isAutomatic(group) || ids.has(m.id));
  const heads = everyone.filter((m) => m.headsGroups.includes(group));
  const followed = new Set(mine.map((f) => f.target));
  return (
    <div className="max-w-3xl">
      <p><Link href="/groups" className="font-semibold text-brand-strong underline">← Groups</Link></p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{GROUPS[group]} group</h1>
        {!isAutomatic(group) && <JoinButton group={group} joined={joined.includes(group)} name={GROUPS[group]} />}
      </div>
      <p className="mt-3 max-w-prose text-lg">{GROUP_ABOUT[group]}</p>
      {group === "chalet" && <p className="mt-2"><Link href="/resources/chalet" className="font-semibold text-brand-strong underline">About the chalet and staying there</Link></p>}
      <p className="mt-2 text-ink-soft">{heads.length ? "Led by " : "No group leader yet."}{heads.map((m, i) => <span key={m.id}>{i > 0 && ", "}<Person member={m} /></span>)}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {activities.map((a) => <FollowButton key={a} kind="activity" target={a} on={followed.has(a)} label={ACTIVITIES[a].label.toLowerCase()} />)}
      </div>
      <p className="mt-1 text-sm text-muted">Following an activity notifies you when a new event is approved.</p>

      <section className="mt-8">
        <h2 className="text-2xl font-bold">Coming up</h2>
        {coming.length === 0 ? <p className="mt-2 text-ink-soft">Nothing on the calendar.</p> : <ul className="mt-3 space-y-1">{coming.map((e) => <li key={e.id}><Link href={`/events/${e.id}`} className="font-semibold text-brand-strong underline">{e.title}</Link> <span className="text-ink-soft">{formatDay(e.startsAt)}, {formatTime(e.startsAt)}</span></li>)}</ul>}
      </section>

      {access ? <Space space={`group:${group}`} viewer={viewer} access={access} chatTitle="Discussion" fileQuery={fileQuery} /> : <p className="mt-8 text-ink-soft">{inGroup(group, joined) ? "" : "Join the group to see its discussion and files."}</p>}

      <section className="mt-8">
        <h2 className="text-2xl font-bold">Members ({members.length})</h2>
        <ul className="mt-3 flex flex-wrap gap-2">{members.map((m) => <li key={m.id} className="card px-3 py-1.5"><Person member={m} /></li>)}</ul>
        <p className="mt-2 text-sm text-muted">People hidden from the directory aren&apos;t listed.</p>
      </section>
    </div>
  );
}
