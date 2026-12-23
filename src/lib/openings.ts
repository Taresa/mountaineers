// "I'm open to this activity then": members add their names, and enough names is a reason to find a leader.
import { ACTIVITIES, ACTIVITY_KEYS, type ActivityKey, type GroupKey } from "./activities";

/** How many people it takes before the group leader can call for a leader. */
export const THRESHOLD = 5;

export const SLOTS = {
  morning: { label: "Morning", starts: "09:00" },
  afternoon: { label: "Afternoon", starts: "13:00" },
  evening: { label: "Evening", starts: "18:00" },
  day: { label: "All day", starts: "09:00" },
} as const;
export type SlotKey = keyof typeof SLOTS;
export const SLOT_KEYS = Object.keys(SLOTS) as SlotKey[];

/** Trips, plus the social and service events members can ask for. Meetings are set by officers. */
export const OPENING_ACTIVITIES: ActivityKey[] = ACTIVITY_KEYS.filter((k) => k !== "meetings");

export type Slot = { activity: ActivityKey; date: string; slot: SlotKey };
export const slotKey = (s: Slot) => `${s.date}|${s.slot}|${s.activity}`;

/** Whether a trip starting at this Pacific "HH:MM" falls in the time frame. */
export function inSlot(slot: SlotKey, time: string): boolean {
  if (slot === "day") return true;
  if (slot === "morning") return time < "12:00";
  if (slot === "afternoon") return time >= "12:00" && time < "17:00";
  return time >= "17:00";
}

/** One entry per activity, date and time frame, soonest first. */
export function groupOpenings<T extends Slot>(rows: T[]): (Slot & { rows: T[] })[] {
  const groups = new Map<string, Slot & { rows: T[] }>();
  for (const r of rows) {
    const key = slotKey(r);
    const g = groups.get(key) ?? { activity: r.activity, date: r.date, slot: r.slot, rows: [] };
    g.rows.push(r);
    groups.set(key, g);
  }
  const order = (s: Slot) => `${s.date}|${SLOT_KEYS.indexOf(s.slot)}|${s.activity}`;
  return [...groups.values()].sort((a, b) => order(a).localeCompare(order(b)));
}

/** A request in one line: "Mount Spokane · Easy · Somewhere with views". */
export const describe = (activity: { levels: readonly string[] | null }, r: { place: string; level: number; note: string }) =>
  [r.place, activity.levels?.[r.level - 1], r.note].filter(Boolean).join(" · ");

type Person = { id: number; leads: ActivityKey[]; headsGroups: GroupKey[] };

/** Who gets the call: everyone who leads this activity, apart from the person sending it. */
export const leadersFor = <T extends Person>(people: T[], activity: ActivityKey, senderId: number): T[] => people.filter((p) => p.id !== senderId && p.leads.includes(activity));

/** The group leader can call once, when enough people are in or someone has described what they want, and nothing on the calendar covers it. */
export function canCall(me: Person, o: { activity: ActivityKey; count: number; asked?: boolean; called: boolean; covered: boolean }): boolean {
  return me.headsGroups.includes(ACTIVITIES[o.activity].group) && (o.count >= THRESHOLD || !!o.asked) && !o.called && !o.covered;
}
