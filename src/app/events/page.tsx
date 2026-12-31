import { EventsTabs } from "@/components/events-tabs";
import { nameOf } from "@/lib/names";
import type { Metadata } from "next";
import Link from "next/link";
import { Calendar } from "@/components/calendar";
import { EventBrowser } from "@/components/event-browser";
import { EventCard } from "@/components/event-card";
import { isLeading } from "@/lib/activities";
import { applyFilter, organizerKey, organizerName, parseFilter } from "@/lib/filters";
import { pacificParts } from "@/lib/pacific";
import { allMembers, membersOnlyCount, myRegistrations, readyToCall, upcomingEvents } from "@/lib/queries";
import { schoolSessions } from "@/lib/school-sessions";
import { canLead, getViewer, isOfficer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Events", description: "Upcoming club trips, classes and socials that are open to the public." };

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const viewer = await getViewer();
  const { member } = viewer;
  const parsed = parseFilter(await searchParams);
  // A visitor has no level or sign-ups, so a member's shared link simply skips those two filters.
  const filter = member ? parsed : { ...parsed, fits: false, mine: false };
  const today = pacificParts(new Date().getTime()).date;
  const [stored, mine, hidden, people] = await Promise.all([upcomingEvents(!!member), myRegistrations(member?.id), member ? 0 : membersOnlyCount(), allMembers()]);
  // School meetings show to everyone, alongside the events.
  const all = [...stored, ...schoolSessions(today, new Map(people.map((m) => [m.id, nameOf(m)])))];
  const leading = all.filter((e) => isLeading(member?.id, e)).map((e) => e.id);
  const events = applyFilter(all, filter, { levels: member?.levels ?? {}, myEventIds: new Set([...mine.keys(), ...leading]) });
  const leaders = [...new Map(all.filter((e) => !e.externalUrl).map((e) => [e.leaderId, e.leaderName]))].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  // Our own club first, then each partner with something on the calendar.
  const partners = [...new Set(all.map(organizerKey))].filter((k) => k && k !== "club").map((key) => ({ key, name: organizerName(key)! })).sort((a, b) => a.name.localeCompare(b.name));
  const organizers = [{ key: "club", name: organizerName("club")! }, ...partners];
  return (
    <>
      {member && <EventsTabs current="events" waiting={await readyToCall(member)} />}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Events</h1>
        <div className="flex flex-wrap gap-2">{isOfficer(viewer) && <Link href="/import" className="btn btn-outline">Events from partners</Link>}{canLead(viewer) && <Link href="/events/new" className="btn btn-primary">Post an event</Link>}</div>
      </div>
      <EventBrowser filter={filter} count={events.length} leaders={leaders} organizers={organizers} isMember={!!member} today={today}>
        {events.length === 0 ? (
          <div className="card p-6"><h2 className="text-lg font-bold">Nothing matches all of these filters</h2><p className="mt-1 text-ink-soft">Remove one above, or widen the dates.</p></div>
        ) : filter.view === "calendar" ? <Calendar events={events} filter={filter} today={today} /> : (
          <ul className="space-y-3">{events.map((e) => <EventCard key={e.id} event={e} showUnrated={filter.levels.length > 0} status={leading.includes(e.id) ? "leading" : mine.get(e.id)} />)}</ul>
        )}
        {hidden > 0 && <p className="mt-5 text-ink-soft">{hidden} more {hidden === 1 ? "event is" : "events are"} for members only. <Link href="/join" className="font-semibold text-brand-strong underline">Join to see them</Link>.</p>}
      </EventBrowser>
    </>
  );
}
