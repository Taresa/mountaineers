// Who is in an activity group and what that lets them do. Plain rules, no database.
import { ACTIVITIES, ACTIVITY_KEYS, GROUPS, type ActivityKey, type GroupKey } from "./activities";

export const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];
export const isGroup = (v: unknown): v is GroupKey => typeof v === "string" && Object.hasOwn(GROUPS, v);

/** Every member is in this one, and can't leave it. */
export const isAutomatic = (g: GroupKey) => g === "conservation";

export const inGroup = (g: GroupKey, joined: readonly string[]) => isAutomatic(g) || joined.includes(g);

export const activitiesIn = (g: GroupKey): ActivityKey[] => ACTIVITY_KEYS.filter((k) => ACTIVITIES[k].group === g);
