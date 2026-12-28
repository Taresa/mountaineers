import { nameOf } from "@/lib/names";
import { isLeading } from "@/lib/activities";
import Link from "next/link";
import { AskBar } from "@/components/ask-bar";
import { EventCard } from "@/components/event-card";
import { myRegistrations, upcomingEvents } from "@/lib/queries";
import { getViewer } from "@/lib/viewer";

export default async function Home() {
  const { member } = await getViewer();
  const [events, mine] = await Promise.all([upcomingEvents(!!member), myRegistrations(member?.id)]);
  const going = events.filter((e) => mine.has(e.id) || isLeading(member?.id, e));
  const shown = (going.length ? going : events).slice(0, 4);
  return (
    <>
      <section className="peaks -mx-4 -mt-8 px-4 pt-10 pb-40 text-spruce-deep sm:-mx-6 sm:px-10 sm:pt-12">
        <h1 className="max-w-2xl text-4xl leading-tight font-bold sm:text-5xl">{member ? `Where to next, ${nameOf(member).split(" ")[0]}?` : "Find your next trail"}</h1>
        {!member && <p className="mt-1 text-lg font-bold">Go together and learn as you go</p>}
        <p className="mt-3 mb-6 max-w-xl text-lg">{member ? "Say what you're in the mood for and we'll set the filters." : "A volunteer-run club for hiking, climbing, skiing, biking and paddling. Come along on a public trip, then join."}</p>
        <div className="max-w-2xl"><AskBar examples /></div>
      </section>
      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold">{going.length ? "Your next trips" : "Coming up"}</h2>
        <Link href="/events" className="font-semibold text-brand-strong underline underline-offset-4">All {events.length} events</Link>
      </div>
      <ul className="mt-4 grid gap-3 lg:grid-cols-2">{shown.map((e) => <EventCard key={e.id} event={e} status={isLeading(member?.id, e) ? "leading" : mine.get(e.id)} />)}</ul>
      {!member && (
        <section className="mt-10 card flex flex-wrap items-center justify-between gap-4 p-6">
          <div><h2 className="text-xl font-bold">Ready to join?</h2><p className="mt-1 text-ink-soft">Dues are $25 to $50 a year, and the application takes about five minutes.</p></div>
          <Link href="/join" className="btn btn-primary">Apply for membership</Link>
        </section>
      )}
    </>
  );
}
