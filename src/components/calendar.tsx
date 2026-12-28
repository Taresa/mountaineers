import Link from "next/link";
import { NameLink } from "./name-link";
import { ACTIVITIES, GROUPS } from "@/lib/activities";
import { eventsByDay, weekOf, type CalendarSpan } from "@/lib/calendar";
import { eventsHref, type EventFilter, type EventRow } from "@/lib/filters";
import { GROUP_COLORS } from "@/lib/group-colors";
import { addDays, formatDate, formatTime, hasNoTime, pacificParts, startTime, weekday } from "@/lib/pacific";
import { GroupLegend } from "./group-legend";

const monthName = (m: string) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const shift = (m: string, by: number) => {
  const d = new Date(`${m}-15T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 7);
};
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** The same results as the list, laid out by month, week or day. */
export function Calendar({ events, filter, today }: { events: EventRow[]; filter: EventFilter; today: string }) {
  const byDay = eventsByDay(events);
  const span = filter.span;
  // With no date chosen, open where the first match is.
  const first = [...byDay.keys()].sort().find((d) => d >= today) ?? today;
  const month = filter.month || filter.date.slice(0, 7) || first.slice(0, 7);
  const date = filter.date || (filter.month ? `${filter.month}-01` : first);
  const week = weekOf(date);
  const days = span === "day" ? [date] : span === "week" ? week : [...byDay.keys()].filter((d) => d.startsWith(month)).sort();
  const count = new Set(days.flatMap((d) => byDay.get(d) ?? []).map((e) => e.id)).size;
  const title = span === "day" ? formatDate(date) : span === "week" ? `${formatDate(week[0])} to ${formatDate(week[6])}` : monthName(month);
  const to = (patch: Partial<EventFilter>) => eventsHref({ ...filter, ...patch });
  const step = (by: number) => (span === "month" ? to({ month: shift(month, by), date: "" }) : to({ date: addDays(date, by * (span === "week" ? 7 : 1)) }));
  const view = (s: CalendarSpan) => (s === "month" ? to({ span: s, month: date.slice(0, 7), date: "" }) : to({ span: s, month: "", date: span === "month" && month !== date.slice(0, 7) ? `${month}-01` : date }));

  const item = (e: EventRow, detail = false) => {
    const group = ACTIVITIES[e.activity].group;
    const color = GROUP_COLORS[group];
    // The leader's name is a link of its own, so it sits beside the event's link and not inside it.
    return (
      <div key={e.id} className={`rounded-md border-l-4 px-2 py-1 text-sm leading-snug font-medium ${color.tint} ${color.edge}`}>
      <Link href={e.school ? `/schools/${e.school}` : `/events/${e.id}`} className="block hover:underline">
        <span aria-hidden>{ACTIVITIES[e.activity].emoji}</span> {!hasNoTime(e) && formatTime(e.startsAt)} {e.title}
        <span className="sr-only">, {GROUPS[group]} group</span>
        {detail && <span className="block font-normal">{ACTIVITIES[e.activity].label}{e.location && ` at ${e.location}`}. {hasNoTime(e) ? `${startTime(e)}.` : `Ends ${pacificParts(e.endsAt).date === pacificParts(e.startsAt).date ? "" : `${formatDate(pacificParts(e.endsAt).date)}, `}${formatTime(e.endsAt)}.`}</span>}
      </Link>
      {detail && <span className="block font-normal">{e.externalUrl ? <>Listed by {e.leaderName}.</> : <>Led by <NameLink id={e.leaderId}>{e.leaderName}</NameLink>.</>}</span>}
      </div>
    );
  };
  const dayNumber = (d: string, outside: boolean) => (
    <Link href={to({ span: "day", date: d, month: "" })} scroll={false} aria-label={`Show ${formatDate(d)}`} className={`inline-block min-w-6 rounded-full px-1.5 text-sm font-semibold hover:underline ${d === today ? "bg-glow text-spruce-deep" : outside ? "text-muted/70" : "text-ink-soft"}`}>{Number(d.slice(8))}</Link>
  );
  const start = addDays(`${month}-01`, -weekday(`${month}-01`));
  const weeks = Math.ceil((weekday(`${month}-01`) + Number(addDays(`${shift(month, 1)}-01`, -1).slice(8))) / 7);
  // Narrow screens get the days that have events, in order.
  const agenda = (list: string[]) => (
    <div className="space-y-4 md:hidden">
      {list.filter((d) => byDay.has(d)).map((d) => <div key={d}><h3 className="mb-1.5 font-bold">{formatDate(d)}</h3><div className="space-y-1.5">{byDay.get(d)!.map((e) => item(e))}</div></div>)}
    </div>
  );

  return (
    <section aria-label={title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{title} <span className="font-sans text-base font-normal text-muted">{count} of {events.length}</span></h2>
        <div className="flex flex-wrap gap-2">
          <div role="group" aria-label="Calendar range" className="flex rounded-md border border-line-strong bg-surface p-0.5">
            {(["day", "week", "month"] as const).map((s) => <Link key={s} href={view(s)} replace scroll={false} aria-current={span === s ? "true" : undefined} className={`rounded px-3 py-2 text-sm font-semibold capitalize ${span === s ? "bg-spruce text-white" : "text-ink-soft"}`}>{s}</Link>)}
          </div>
          <Link href={step(-1)} replace scroll={false} className="btn btn-outline" aria-label={`Previous ${span}`}>←</Link>
          <Link href={span === "month" ? to({ month: today.slice(0, 7), date: "" }) : to({ date: today })} replace scroll={false} className="btn btn-outline">Today</Link>
          <Link href={step(1)} replace scroll={false} className="btn btn-outline" aria-label={`Next ${span}`}>→</Link>
        </div>
      </div>
      <GroupLegend activities={events.map((e) => e.activity)} />

      {span === "month" && <>
        <div className="card hidden overflow-hidden md:block">
          <div aria-hidden className="grid grid-cols-7 border-b border-line bg-sunken text-center text-sm font-semibold text-muted">
            {WEEKDAYS.map((d) => <div key={d} className="py-1.5">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-px bg-line">
            {Array.from({ length: weeks * 7 }, (_, i) => {
              const d = addDays(start, i);
              const outside = !d.startsWith(month);
              return (
                <div key={d} className={`min-h-24 min-w-0 space-y-1 p-1.5 ${outside ? "bg-canvas" : "bg-surface"}`}>
                  <div>{dayNumber(d, outside)}</div>
                  {!outside && byDay.get(d)?.map((e) => item(e))}
                </div>
              );
            })}
          </div>
        </div>
        {agenda(days)}
      </>}

      {span === "week" && <>
        <div className="card hidden grid-cols-7 gap-px overflow-hidden bg-line md:grid">
          {week.map((d, i) => (
            <div key={d} className="min-h-40 min-w-0 space-y-1 bg-surface p-1.5 break-words">
              <div className="text-sm font-semibold text-muted"><span aria-hidden>{WEEKDAYS[i]} </span>{dayNumber(d, false)}</div>
              {byDay.get(d)?.map((e) => item(e))}
            </div>
          ))}
        </div>
        {agenda(week)}
      </>}

      {span === "day" && <div className="space-y-2">{byDay.get(date)?.map((e) => item(e, true))}</div>}

      {count === 0 && <p className="mt-3 text-ink-soft">Nothing matching {span === "day" ? "on this day" : `this ${span}`}. {events.length > 0 && `Your ${events.length === 1 ? "match is" : `${events.length} matches are`} on other dates.`}</p>}
    </section>
  );
}
