import type { Metadata } from "next";
import Link from "next/link";
import { ReviewEvent } from "@/components/event-actions";
import { LevelPill } from "@/components/event-card";
import { NotForYou } from "@/components/not-for-you";
import { Person } from "@/components/person";
import { ACTIVITIES, ACTIVITY_KEYS, GROUPS } from "@/lib/activities";
import { formatDay, formatTime } from "@/lib/pacific";
import { pendingEvents } from "@/lib/queries";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Review events" };

export default async function Review() {
  const { member } = await getViewer();
  if (!member?.headsGroups.length) return <NotForYou who="Activity group leaders" what="review events" />;
  const rows = await pendingEvents(ACTIVITY_KEYS.filter((k) => member.headsGroups.includes(ACTIVITIES[k].group)));
  return (
    <>
      <h1 className="text-3xl font-bold">Events to review</h1>
      <p className="mt-2 text-ink-soft">New events in {member.headsGroups.map((g) => GROUPS[g]).join(" and ")} wait here before they reach the calendar.</p>
      {rows.length === 0 && <p className="card mt-6 p-6 font-medium">You&apos;re all caught up.</p>}
      <ul className="mt-6 space-y-4">
        {rows.map(({ event: e, leader }) => (
          <li key={e.id} className="card p-5">
            <h2 className="text-xl font-bold"><Link href={`/events/${e.id}`} className="underline-offset-4 hover:underline"><span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {e.title}</Link></h2>
            <p className="mt-1 text-ink-soft">{formatDay(e.startsAt)}, {formatTime(e.startsAt)} at {e.location}, {e.area}. Led by <Person member={leader} /></p>
            <p className="mt-2 max-w-prose">{e.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2"><LevelPill activity={e.activity} level={e.level} /><span className="text-sm font-medium text-muted">{[e.miles && `${e.miles / 10} miles`, e.gainFt && `${e.gainFt.toLocaleString("en-US")} ft`, `${e.capacity} spots`, e.mode === "approval" ? "leader approves" : "open sign-up"].filter(Boolean).join(", ")}</span></div>
            <ReviewEvent eventId={e.id} />
          </li>
        ))}
      </ul>
    </>
  );
}
