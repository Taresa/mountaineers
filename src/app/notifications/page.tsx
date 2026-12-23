import type { Metadata } from "next";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { FollowButton, MarkAllRead } from "@/components/follow-buttons";
import { NotForYou } from "@/components/not-for-you";
import { db, schema } from "@/db";
import { ACTIVITIES, ACTIVITY_KEYS } from "@/lib/activities";
import { formatDay, formatTime } from "@/lib/pacific";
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
  const followed = new Set(mine.filter((f) => f.kind === "activity").map((f) => f.target));
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Notifications</h1>
      {list.some((n) => !n.read) && <p className="mt-3 flex flex-wrap items-center gap-2"><MarkAllRead /></p>}
      {list.length === 0 ? <p className="mt-4 text-ink-soft">Nothing yet.</p> : (
        <ul className="mt-4 space-y-2">
          {list.map((n) => (
            <li key={n.id} className={`card p-3 ${n.read ? "" : "border-brand"}`}>
              {!n.read && <span className="pill mr-2 bg-glow-soft text-glow-ink">New</span>}
              <Link href={n.path} className="font-semibold text-brand-strong underline">{n.body}</Link>
              <p className="text-sm text-muted">{formatDay(n.createdAt)}, {formatTime(n.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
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
