// Every time in the app is Pacific wall-clock time, whatever zone the browser or the server is in.

const ZONE = "America/Los_Angeles";

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function wallParts(ms: number) {
  const p = Object.fromEntries(parts.formatToParts(ms).map((x) => [x.type, x.value]));
  return { year: p.year, month: p.month, day: p.day, hour: p.hour, minute: p.minute, second: p.second };
}

/** The Pacific wall-clock reading of an instant, as if it were UTC. */
function wallAsUtc(ms: number): number {
  const w = wallParts(ms);
  return Date.UTC(+w.year, +w.month - 1, +w.day, +w.hour, +w.minute, +w.second);
}

/** "2026-12-20" and "08:30" for an instant, in Pacific time (the formats of <input type="date"> and "time">). */
export function pacificParts(ms: number): { date: string; time: string } {
  const w = wallParts(ms);
  return { date: `${w.year}-${w.month}-${w.day}`, time: `${w.hour}:${w.minute}` };
}

/** The instant for a Pacific date ("2026-12-20") and time ("08:30"), or null if either is malformed. */
export function pacificToMs(date: string, time: string): number | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !t) return null;
  const [y, mo, day, h, mi] = [+d[1], +d[2], +d[3], +t[1], +t[2]];
  const guess = Date.UTC(y, mo - 1, day, h, mi);
  const check = new Date(guess);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== day || h > 23 || mi > 59) return null;
  // Subtract the zone's offset, then once more in case the first guess landed across a daylight-saving change.
  const first = guess - (wallAsUtc(guess) - guess);
  return guess - (wallAsUtc(first) - first);
}

/** Adds whole days to a "2026-12-20" date. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 is Sunday. */
export const weekday = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();

/** The Saturday and Sunday of this weekend. On a Sunday, that is just today. */
export function thisWeekend(today: string): { from: string; to: string } {
  const day = weekday(today);
  if (day === 0) return { from: today, to: today };
  const from = addDays(today, 6 - day);
  return { from, to: addDays(from, 1) };
}

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: ZONE, ...o });
const dayFmt = fmt({ weekday: "short", month: "short", day: "numeric" });
const longFmt = fmt({ weekday: "long", month: "long", day: "numeric", year: "numeric" });
const timeFmt = fmt({ hour: "numeric", minute: "2-digit" });

export const formatDay = (ms: number) => dayFmt.format(ms);
export const formatLongDay = (ms: number) => longFmt.format(ms);
export const formatTime = (ms: number) => timeFmt.format(ms);

/** A listing from another organization with no time on their page is stored as midnight. */
export const hasNoTime = (e: { startsAt: number; externalUrl?: string | null }) => !!e.externalUrl && pacificParts(e.startsAt).time === "00:00";
export const startTime = (e: { startsAt: number; externalUrl?: string | null }) => (hasNoTime(e) ? "Time not listed" : formatTime(e.startsAt));
/** "Sun, Dec 27" for a plain date. */
export const formatDate = (date: string) => formatDay(Date.parse(`${date}T20:00:00Z`));

/** Moves an instant forward by whole weeks, keeping the same Pacific clock time across daylight-saving changes. */
export function addWeeks(ms: number, weeks: number): number {
  const p = pacificParts(ms);
  return pacificToMs(addDays(p.date, weeks * 7), p.time) ?? ms + weeks * 7 * 86_400_000;
}

/** Where a duplicated event most likely moves to: the same weekday, at least a week from today. */
export function nextSameWeekday(date: string, today: string): string {
  const soonest = addDays(today, 7);
  let d = addDays(date, 7);
  while (d < soonest) d = addDays(d, 7);
  return d;
}

/** "January 4, 2027" for a "2027-01-04" date. */
export const formatFullDate = (date: string) => formatLongDay(Date.parse(`${date}T20:00:00Z`)).replace(/^\w+, /, "");
