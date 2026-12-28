import { searchPages } from "@/lib/site-search";
import type { Metadata } from "next";
import Link from "next/link";
import { Person } from "@/components/person";
import { nameOf } from "@/lib/names";
import { formatDay } from "@/lib/pacific";
import { publicPeople } from "@/lib/profiles";
import { listMembers, upcomingEvents } from "@/lib/queries";
import { getViewer } from "@/lib/viewer";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

const LIMIT = 20;

/** Pages, people and upcoming events. Each viewer finds only what they could already see. */
export default async function Search({ searchParams }: PageProps<"/search">) {
  const { q: raw } = await searchParams;
  const q = typeof raw === "string" ? raw.trim().slice(0, 60) : "";
  const viewer = await getViewer();
  const { member } = viewer;
  const pages = q ? await searchPages(q, viewer) : [];
  const match = (text: string) => text.toLowerCase().includes(q.toLowerCase());
  const shown = member ? null : await publicPeople();
  // Display names only: matching full names would give away who is behind a display name.
  const people = q ? (await listMembers()).filter((m) => !m.guestContact && (!shown || shown.has(m.id)) && match(nameOf(m))) : [];
  const events = q ? (await upcomingEvents(!!member)).filter((e) => match(e.title)) : [];
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Search</h1>
      {!q ? <p className="mt-2 text-ink-soft">Type a page, a person&apos;s name or part of an event title in the box at the top.</p> : <p role="status" className="mt-2 text-ink-soft">{pages.length} {pages.length === 1 ? "page" : "pages"}, {people.length} {people.length === 1 ? "person" : "people"} and {events.length} upcoming {events.length === 1 ? "event" : "events"} match “{q}”.</p>}
      {pages.length > 0 && (
        <section className="mt-6">
          <h2 className="text-2xl font-bold">Pages</h2>
          <ul className="mt-3 space-y-2">{pages.slice(0, LIMIT).map((p) => <li key={p.href} className="card px-4 py-3"><Link href={p.href} className="font-bold text-brand-strong underline">{p.title}</Link>{p.about && <span className="block text-sm text-muted">{p.about}</span>}</li>)}</ul>
          {pages.length > LIMIT && <p className="mt-2 text-sm text-muted">Showing the first {LIMIT}.</p>}
        </section>
      )}
      {people.length > 0 && (
        <section className="mt-6">
          <h2 className="text-2xl font-bold">People</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{people.slice(0, LIMIT).map((m) => <li key={m.id} className="card px-3 py-2"><Person member={m} /></li>)}</ul>
        </section>
      )}
      {events.length > 0 && (
        <section className="mt-6">
          <h2 className="text-2xl font-bold">Events</h2>
          <ul className="mt-3 space-y-2">{events.slice(0, LIMIT).map((e) => <li key={e.id} className="card px-4 py-3"><Link href={`/events/${e.id}`} className="font-bold text-brand-strong underline">{e.title}</Link><span className="block text-sm text-muted">{formatDay(e.startsAt)}{e.area && `, ${e.area}`}</span></li>)}</ul>
          {events.length > LIMIT && <p className="mt-2 text-sm text-muted">Showing the next {LIMIT}.</p>}
        </section>
      )}
    </div>
  );
}
