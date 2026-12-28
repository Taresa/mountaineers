import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { FollowButton, MarkAllRead } from "@/components/follow-buttons";
import { NotForYou } from "@/components/not-for-you";
import { TopicSwitch } from "@/components/notice-controls";
import { SCHOOLS } from "@/content/schools";
import { db, schema } from "@/db";
import { ACTIVITIES, ACTIVITY_KEYS } from "@/lib/activities";
import { nextElection, openSchools } from "@/lib/announcements";
import { TOPICS, type Topic } from "@/lib/notify-rules";
import { formatDate, formatDay, formatTime } from "@/lib/pacific";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Notifications" };

export default async function Notifications() {
  const { member } = await getViewer();
  if (!member) return <NotForYou who="Members" what="get notifications" />;
  const { notifications, follows } = schema;
  const [list, mine] = await Promise.all([
    db.select().from(notifications).where(eq(notifications.memberId, member.id)).orderBy(desc(notifications.createdAt), desc(notifications.id)).limit(50),
    db.select().from(follows).where(eq(follows.memberId, member.id)),
  ]);
  const [open, election] = await Promise.all([openSchools(), nextElection()]);
  const has = (kind: "on" | "off", target: string) => mine.some((f) => f.kind === kind && f.target === target);
  const allSchools = has("on", "school:all");
  const followed = new Set(mine.filter((f) => f.kind === "activity").map((f) => f.target));
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Notifications</h1>
      <p className="mt-3 flex flex-wrap items-center gap-4">
        {list.some((n) => !n.read) && <MarkAllRead />}
        <a href="#settings" className="font-semibold text-brand-strong underline">Manage notifications</a>
      </p>
      {list.length === 0 ? <p className="mt-4 text-ink-soft">Nothing yet.</p> : (
        <ul className="mt-4 space-y-2">
          {list.map((n) => (
            <li key={n.id} className={`card p-3 ${n.read ? "" : "border-brand"}`}>
              {!n.read && <span className="pill mr-2 bg-glow-soft text-glow-ink">New</span>}
              <Link href={n.path} className="font-semibold text-brand-strong underline">{n.body}</Link>
              <p className="text-sm text-muted">{formatDay(n.createdAt)}, {formatTime(n.createdAt)}. <a href="#settings" className="underline">Turn off notices like this</a></p>
            </li>
          ))}
        </ul>
      )}
      <section id="settings" className="mt-10 scroll-mt-4">
        <h2 className="text-2xl font-bold">What to tell me about</h2>
        <div className="mt-2 divide-y divide-line border-y border-line">
          {(Object.keys(TOPICS) as Topic[]).map((t) => (
            <TopicSwitch key={t} target={t} label={TOPICS[t].label} hint={t === "elections" && election ? `Next one: ${formatDate(election)}.` : TOPICS[t].hint}
              on={TOPICS[t].byDefault ? !has("off", t) : has("on", t)} />
          ))}
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-bold">School applications</h2>
        <p className="mt-1 text-ink-soft">Hear when a school starts accepting applications.</p>
        <div className="mt-2 divide-y divide-line border-y border-line">
          <TopicSwitch target="school:all" label="All schools" on={allSchools} />
          {!allSchools && SCHOOLS.map((s) => <TopicSwitch key={s.slug} target={`school:${s.slug}`} label={s.name} hint={open.includes(s.slug) ? "Accepting applications now." : undefined} on={has("on", `school:${s.slug}`)} />)}
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-bold">Tell me about new events</h2>
        <p className="mt-1 text-ink-soft">Choose activities to follow. Events you sign up for or follow send updates without this.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {ACTIVITY_KEYS.map((a) => <FollowButton key={a} kind="activity" target={a} on={followed.has(a)} label={ACTIVITIES[a].label.toLowerCase()} />)}
        </div>
      </section>
    </div>
  );
}
