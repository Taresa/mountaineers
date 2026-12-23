// Which days a calendar view covers, and which events fall on them. Plain date rules, no database.
import { addDays, pacificParts, weekday } from "./pacific";

export type CalendarSpan = "month" | "week" | "day";

/** The seven dates, Sunday first, of the week holding this date. */
export function weekOf(date: string): string[] {
  const sunday = addDays(date, -weekday(date));
  return Array.from({ length: 7 }, (_, i) => addDays(sunday, i));
}

/** Events by date, earliest first. A trip over several days is on each of them. */
export function eventsByDay<T extends { startsAt: number; endsAt: number }>(events: T[]): Map<string, T[]> {
  const days = new Map<string, T[]>();
  for (const e of [...events].sort((a, b) => a.startsAt - b.startsAt)) {
    const last = pacificParts(Math.max(e.startsAt, e.endsAt)).date;
    let date = pacificParts(e.startsAt).date;
    // Capped so one mistyped end date can't fill the calendar.
    for (let n = 0; n < 31 && date <= last; n++, date = addDays(date, 1)) days.set(date, [...(days.get(date) ?? []), e]);
  }
  return days;
}
