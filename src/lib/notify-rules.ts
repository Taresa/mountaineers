import { levelWarning, type ActivityKey, type Levels } from "./activities";

/** Each person once, never the one who did it, and only members: guests have nowhere to read it. */
export function recipients(ids: (number | null | undefined)[], actorId: number | null | undefined, guests: ReadonlySet<number> = new Set()): number[] {
  return [...new Set(ids)].filter((id): id is number => typeof id === "number" && id !== actorId && !guests.has(id));
}

/** What a member can switch on or off. byDefault: true means they get it unless they say no. */
export const TOPICS = {
  matches: { label: "New events that match my profile", hint: "Your interests, at or below your level.", byDefault: true },
  changes: { label: "Changes and messages for my events", hint: "Cancellations, new times or places, spots that open and replies to your requests.", byDefault: true },
  leading: { label: "Trip leader items", hint: "Sign-ups, reviews and calls for leaders.", byDefault: true },
  mentions: { label: "When someone tags me", hint: "In a message.", byDefault: true },
  elections: { label: "Upcoming club elections", hint: "When an officer announces one.", byDefault: false },
} as const;
export type Topic = keyof typeof TOPICS;
export const isTopic = (v: unknown): v is Topic => typeof v === "string" && Object.hasOwn(TOPICS, v);

/** An interest of theirs, rated no higher than the level on their profile. With no level set, only easy or unrated. */
export const matchesProfile = (m: { interests: ActivityKey[]; levels: Levels }, e: { activity: ActivityKey; level: number | null }) =>
  m.interests.includes(e.activity) && levelWarning(e.activity, e.level, m.levels) === null;
