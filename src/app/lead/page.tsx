import type { Metadata } from "next";
import Link from "next/link";
import { NotForYou } from "@/components/not-for-you";
import { ACTIVITIES } from "@/lib/activities";
import { formatDay, formatTime } from "@/lib/pacific";
import { eventsLedBy } from "@/lib/queries";
import { canLead, getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "My trips" };
const STATUS = { approved: "On the calendar", pending: "Waiting for review", returned: "Needs changes", cancelled: "Cancelled" };

export default async function Lead() {
  const viewer = await getViewer();
  if (!viewer.member || !canLead(viewer)) return <NotForYou who="Trip leaders" what="see trips they run" />;
  const rows = await eventsLedBy(viewer.member.id);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">Trips I&apos;m leading</h1><Link href="/events/new" className="btn btn-primary">Post an event</Link></div>
      {rows.length === 0 && <p className="mt-4 text-ink-soft">Nothing coming up. Post one, or duplicate a past favorite.</p>}
      <ul className="mt-6 space-y-3">
        {rows.map(({ event: e, attending, requested }) => (
          <li key={e.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <h2 className="text-lg font-bold"><Link href={`/events/${e.id}`} className="underline-offset-4 hover:underline"><span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {e.title}</Link></h2>
              <p className="text-ink-soft">{formatDay(e.startsAt)}, {formatTime(e.startsAt)}. {STATUS[e.status]}. {attending} of {e.capacity} going.</p>
              {requested > 0 && <Link href={`/events/${e.id}#roster`} className="font-semibold text-glow-ink underline">{requested} {requested === 1 ? "request" : "requests"} to answer</Link>}
            </div>
            <div className="flex gap-2">{e.status !== "cancelled" && <Link href={`/events/${e.id}/edit`} className="btn btn-outline">Edit<span className="sr-only"> {e.title}</span></Link>}<Link href={`/events/new?from=${e.id}`} className="btn btn-outline">Duplicate<span className="sr-only"> {e.title}</span></Link></div>
          </li>
        ))}
      </ul>
    </>
  );
}
