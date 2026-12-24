import Link from "next/link";
import { ACTIVITIES } from "@/lib/activities";
import { eventsHref, type EventFilter, type EventRow } from "@/lib/filters";
import { addDays, formatDate, formatTime, hasNoTime, pacificParts, weekday } from "@/lib/pacific";

const monthName = (m: string) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const shift = (m: string, by: number) => {
  const d = new Date(`${m}-15T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 7);
};

/** The same results as the list, laid out by month. Narrow screens get the days that have events, in order. */
export function Calendar({ events, filter, today }: { events: EventRow[]; filter: EventFilter; today: string }) {
  const byDay = Map.groupBy([...events].sort((a, b) => a.startsAt - b.startsAt), (e) => pacificParts(e.startsAt).date);
  const month = filter.month || [...byDay.keys()][0]?.slice(0, 7) || today.slice(0, 7);
  const inMonth = [...byDay].filter(([d]) => d.startsWith(month));
  const count = inMonth.reduce((n, [, list]) => n + list.length, 0);
  const first = `${month}-01`;
  const start = addDays(first, -weekday(first));
  const last = addDays(`${shift(month, 1)}-01`, -1);
  const weeks = Math.ceil((weekday(first) + Number(last.slice(8))) / 7);
  const go = (by: number) => eventsHref({ ...filter, month: shift(month, by) });
  const item = (e: EventRow) => (
    <Link key={e.id} href={`/events/${e.id}`} className="block rounded-md bg-brand-soft px-2 py-1 text-sm leading-snug font-medium text-brand-strong hover:bg-brand hover:text-white">
      <span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {!hasNoTime(e) && formatTime(e.startsAt)} {e.title}
    </Link>
  );
  return (
    <section aria-label={monthName(month)}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{monthName(month)} <span className="font-sans text-base font-normal text-muted">{count} of {events.length}</span></h2>
        <div className="flex gap-2">
          <Link href={go(-1)} replace scroll={false} className="btn btn-outline" aria-label="Previous month">←</Link>
          <Link href={go(1)} replace scroll={false} className="btn btn-outline" aria-label="Next month">→</Link>
        </div>
      </div>
      <div className="card hidden overflow-hidden md:block">
        <div aria-hidden className="grid grid-cols-7 border-b border-line bg-sunken text-center text-sm font-semibold text-muted">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-1.5">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-px bg-line">
          {Array.from({ length: weeks * 7 }, (_, i) => {
            const d = addDays(start, i);
            const outside = !d.startsWith(month);
            return (
              <div key={d} className={`min-h-24 min-w-0 space-y-1 p-1.5 ${outside ? "bg-canvas" : "bg-surface"}`}>
                <div className={`text-sm font-semibold ${d === today ? "inline-block rounded-full bg-glow px-1.5 text-spruce-deep" : outside ? "text-muted/70" : "text-ink-soft"}`}>{Number(d.slice(8))}</div>
                {!outside && byDay.get(d)?.map(item)}
              </div>
            );
          })}
        </div>
      </div>
      <div className="space-y-4 md:hidden">
        {inMonth.map(([d, list]) => <div key={d}><h3 className="mb-1.5 font-bold">{formatDate(d)}</h3><div className="space-y-1.5">{list.map(item)}</div></div>)}
      </div>
      {count === 0 && events.length > 0 && <p className="mt-3 text-ink-soft">Nothing matching this month. Your {events.length === 1 ? "match is" : `${events.length} matches are`} in another month.</p>}
    </section>
  );
}
