import type { CalendarSpan } from "./calendar";
import { isLeading } from "./activities";
import { ACTIVITIES, ACTIVITY_KEYS, isActivity, LEVEL_LABELS, type ActivityKey, type Level, type Levels } from "./activities";
import { SOURCES } from "./import/sources";
import { APP_NAME } from "./brand";
import { formatDate, pacificParts, weekday } from "./pacific";

/**
 * The one definition of event search. The URL holds the whole filter, and every surface (desktop panel, phone
 * sheet, list, calendar, plain-language search) reads and writes this same object, so they can't disagree.
 */
export type EventFilter = {
  q: string;
  activities: ActivityKey[];
  levels: Level[];
  fits: boolean;
  from: string;
  to: string;
  days: "" | "weekday" | "weekend";
  leader: number | null;
  /** "" for anyone, "club" for our own events, or a partner organization's key. */
  organizer: string;
  open: boolean;
  mine: boolean;
  sort: SortKey;
  view: "list" | "calendar";
  month: string;
  /** How much of the calendar shows, and the day it is opened to in week and day views. */
  span: CalendarSpan;
  date: string;
};

export const SORTS = { soonest: "Soonest first", easiest: "Easiest first", hardest: "Hardest first", spots: "Most spots left" } as const;
export type SortKey = keyof typeof SORTS;

export const EMPTY_FILTER: EventFilter = {
  q: "", activities: [], levels: [], fits: false, from: "", to: "", days: "", leader: null, organizer: "", open: false, mine: false,
  sort: "soonest", view: "list", month: "", span: "month", date: "",
};

export type EventRow = {
  id: number;
  title: string;
  activity: ActivityKey;
  kind: string;
  level: number | null;
  startsAt: number;
  endsAt: number;
  area: string;
  location: string;
  description: string;
  capacity: number;
  attending: number;
  mode: "open" | "approval";
  isPublic: boolean;
  leaderId: number;
  coLeaders?: number[];
  externalUrl?: string | null;
  /** Set for a school meeting: it links to the school instead of an event. */
  school?: string;
  sourceName?: string | null;
  leaderName: string;
};

export const CLUB = "club";
export const organizerKey = (e: { sourceName?: string | null }) => (e.sourceName ? (SOURCES.find((s) => s.name === e.sourceName)?.key ?? "") : CLUB);
export const organizerName = (key: string) => (key === CLUB ? APP_NAME : SOURCES.find((s) => s.key === key)?.name);

type Params = Record<string, string | string[] | undefined>;

export function isDate(v: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** Reads a filter from a URL. Anything unrecognized is dropped, so an edited or outdated link still works. */
export function parseFilter(params: Params): EventFilter {
  const one = (k: string) => {
    const v = params[k];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };
  const list = (k: string) => [...new Set(one(k).split(",").filter(Boolean))];
  const date = (k: string) => (isDate(one(k)) ? one(k) : "");
  const leader = Number(one("leader"));
  const sort = one("sort");
  const days = one("days");
  return {
    q: one("q").trim().slice(0, 100),
    activities: ACTIVITY_KEYS.filter((a) => list("activity").includes(a)),
    levels: ([1, 2, 3] as const).filter((l) => list("level").includes(String(l))),
    fits: one("fits") === "1",
    from: date("from"),
    to: date("to"),
    days: days === "weekday" || days === "weekend" ? days : "",
    leader: Number.isInteger(leader) && leader > 0 ? leader : null,
    organizer: organizerName(one("organizer")) ? one("organizer") : "",
    open: one("open") === "1",
    mine: one("mine") === "1",
    sort: Object.hasOwn(SORTS, sort) ? (sort as SortKey) : "soonest",
    view: one("view") === "calendar" ? "calendar" : "list",
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(one("month")) ? one("month") : "",
    span: one("span") === "week" || one("span") === "day" ? (one("span") as CalendarSpan) : "month",
    date: date("date"),
  };
}

/** Writes a filter as a query string, leaving out defaults so links stay short. */
export function toQuery(f: EventFilter): string {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.activities.length) p.set("activity", f.activities.join(","));
  if (f.levels.length) p.set("level", f.levels.join(","));
  if (f.fits) p.set("fits", "1");
  if (f.from) p.set("from", f.from);
  if (f.to) p.set("to", f.to);
  if (f.days) p.set("days", f.days);
  if (f.leader) p.set("leader", String(f.leader));
  if (f.organizer) p.set("organizer", f.organizer);
  if (f.open) p.set("open", "1");
  if (f.mine) p.set("mine", "1");
  if (f.sort !== "soonest") p.set("sort", f.sort);
  if (f.view !== "list") p.set("view", f.view);
  if (f.view === "calendar") {
    if (f.span !== "month") p.set("span", f.span);
    if (f.month) p.set("month", f.month);
    if (f.date) p.set("date", f.date);
  }
  return p.toString().replaceAll("%2C", ",");
}

export const eventsHref = (f: EventFilter) => {
  const q = toQuery(f);
  return q ? `/events?${q}` : "/events";
};

export type FilterContext = { levels: Levels; myEventIds: ReadonlySet<number> };

export function applyFilter(events: EventRow[], f: EventFilter, ctx: FilterContext): EventRow[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const kept = events.filter((e) => {
    const date = pacificParts(e.startsAt).date;
    if (f.activities.length && !f.activities.includes(e.activity)) return false;
    // An unrated event might suit any level, so a difficulty filter keeps it and the card says it is unrated.
    if (f.levels.length && e.level && !f.levels.includes(e.level as Level)) return false;
    // With no level on file for an activity, only its easiest events count as a fit.
    if (f.fits && e.level && e.level > (ctx.levels[e.activity] ?? 1)) return false;
    if (f.from && date < f.from) return false;
    if (f.to && date > f.to) return false;
    if (f.days) {
      const weekend = weekday(date) === 0 || weekday(date) === 6;
      if (weekend !== (f.days === "weekend")) return false;
    }
    if (f.leader && !isLeading(f.leader, e)) return false;
    if (f.organizer && organizerKey(e) !== f.organizer) return false;
    if (f.open && e.attending >= e.capacity) return false;
    if (f.mine && !ctx.myEventIds.has(e.id)) return false;
    if (words.length) {
      const text = `${e.title} ${e.location} ${e.area} ${e.leaderName} ${e.description} ${ACTIVITIES[e.activity].label}`.toLowerCase();
      if (!words.every((w) => text.includes(w))) return false;
    }
    return true;
  });
  const soonest = (a: EventRow, b: EventRow) => a.startsAt - b.startsAt || a.id - b.id;
  // Events with no level (socials) go last whichever way difficulty is sorted.
  const byLevel = (dir: 1 | -1) => (a: EventRow, b: EventRow) =>
    Number(!a.level) - Number(!b.level) || dir * ((a.level ?? 0) - (b.level ?? 0)) || soonest(a, b);
  const order = {
    soonest,
    easiest: byLevel(1),
    hardest: byLevel(-1),
    spots: (a: EventRow, b: EventRow) => b.capacity - b.attending - (a.capacity - a.attending) || soonest(a, b),
  }[f.sort];
  return kept.sort(order);
}

export type Chip = { label: string; without: EventFilter };

/** One removable chip per applied filter. */
export function chips(f: EventFilter, leaderName: (id: number) => string | undefined): Chip[] {
  const out: Chip[] = [];
  const add = (label: string, patch: Partial<EventFilter>) => out.push({ label, without: { ...f, ...patch } });
  if (f.q) add(`“${f.q}”`, { q: "" });
  for (const a of f.activities) add(`${ACTIVITIES[a].emoji} ${ACTIVITIES[a].label}`, { activities: f.activities.filter((x) => x !== a) });
  for (const l of f.levels) add(LEVEL_LABELS[l], { levels: f.levels.filter((x) => x !== l) });
  if (f.fits) add("Fits my level", { fits: false });
  if (f.from && f.from === f.to) add(formatDate(f.from), { from: "", to: "" });
  else if (f.from && f.to) add(`${formatDate(f.from)} to ${formatDate(f.to)}`, { from: "", to: "" });
  else if (f.from) add(`From ${formatDate(f.from)}`, { from: "" });
  else if (f.to) add(`Until ${formatDate(f.to)}`, { to: "" });
  if (f.days) add(f.days === "weekend" ? "Weekends" : "Weekdays", { days: "" });
  if (f.leader) add(`Led by ${leaderName(f.leader) ?? "someone else"}`, { leader: null });
  if (f.organizer) add(`By ${organizerName(f.organizer)}`, { organizer: "" });
  if (f.open) add("Spots left", { open: false });
  if (f.mine) add("My events", { mine: false });
  return out;
}

/** Clears what is being searched for but keeps how it is shown. Only the Clear button calls this. */
export const cleared = (f: EventFilter): EventFilter => ({ ...EMPTY_FILTER, sort: f.sort, view: f.view, month: f.month, span: f.span, date: f.date });

export { isActivity };
