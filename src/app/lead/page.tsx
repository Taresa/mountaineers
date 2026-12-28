import { nameOf } from "@/lib/names";
import { NameLink } from "@/components/name-link";
import type { Metadata } from "next";
import Link from "next/link";
import { NotForYou } from "@/components/not-for-you";
import { ACTIVITIES, activitiesFor } from "@/lib/activities";
import { describe, SLOTS, slotKey } from "@/lib/openings";
import { formatDate, formatDay, formatTime } from "@/lib/pacific";
import { allMembers, callsFor, eventsLedBy } from "@/lib/queries";
import { canLead, getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "My trips" };
const STATUS = { approved: "On the calendar", pending: "Waiting for review", returned: "Needs changes", cancelled: "Cancelled" };

export default async function Lead() {
  const viewer = await getViewer();
  if (!viewer.member) return <NotForYou who="Trip leaders" what="see trips they run" />;
  const [rows, calls, people] = await Promise.all([eventsLedBy(viewer.member.id), callsFor(viewer.member), allMembers()]);
  // A co-leader may have trips to run without being able to post new ones.
  if (!canLead(viewer) && !rows.length) return <NotForYou who="Trip leaders" what="see trips they run" />;
  const postable = activitiesFor(viewer.member);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">Trips I&apos;m leading</h1>{canLead(viewer) && <Link href="/events/new" className="btn btn-primary">Post an event</Link>}</div>
      {calls.length > 0 && (
        <section aria-labelledby="wanted" className="mt-6">
          <h2 id="wanted" className="text-xl font-bold">Leaders wanted</h2>
          <p className="text-sm text-muted"><Link href="/notifications#settings" className="underline">Manage notifications</Link></p>
          <ul className="mt-3 space-y-3">
            {calls.map((c) => {
              const sender = people.find((p) => p.id === c.calledBy);
              return (
                <li key={slotKey(c)} className="card flex flex-wrap items-center justify-between gap-4 bg-glow-soft p-5">
                  <div className="min-w-0 font-medium">
                    <p>{sender && <NameLink id={sender.id}>{nameOf(sender)}</NameLink>}: {c.rows.length} {c.rows.length === 1 ? "person wants" : "people want"} {ACTIVITIES[c.activity].label.toLowerCase()} on {formatDate(c.date)}, {SLOTS[c.slot].label.toLowerCase()}. Can you lead it?</p>
                    {c.rows.filter((r) => r.place || r.level || r.note).map((r) => <p key={r.memberId} className="mt-1 font-normal break-words">{describe(ACTIVITIES[c.activity], r)}</p>)}
                  </div>
                  <Link href={`/events/new?activity=${c.activity}&date=${c.date}&slot=${c.slot}`} className="btn btn-primary">Post this trip<span className="sr-only">: {ACTIVITIES[c.activity].label}, {formatDate(c.date)}</span></Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {rows.length === 0 && <p className="mt-4 text-ink-soft">Nothing coming up. Post one, or duplicate a past favorite.</p>}
      <ul className="mt-6 space-y-3">
        {rows.map(({ event: e, attending, requested }) => (
          <li key={e.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <h2 className="text-lg font-bold"><Link href={`/events/${e.id}`} className="underline-offset-4 hover:underline"><span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {e.title}</Link></h2>
              <p className="text-ink-soft">{formatDay(e.startsAt)}, {formatTime(e.startsAt)}. {STATUS[e.status]}. {attending} of {e.capacity} going.</p>
              {requested > 0 && <Link href={`/events/${e.id}#roster`} className="font-semibold text-glow-ink underline">{requested} {requested === 1 ? "request" : "requests"} to answer</Link>}
            </div>
            <div className="flex gap-2">{e.status !== "cancelled" && <Link href={`/events/${e.id}/edit`} className="btn btn-outline">Edit<span className="sr-only"> {e.title}</span></Link>}{postable.includes(e.activity) && <Link href={`/events/new?from=${e.id}`} className="btn btn-outline">Duplicate<span className="sr-only"> {e.title}</span></Link>}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
