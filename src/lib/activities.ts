export const GROUPS = {
  hike: "Hiking",
  climb: "Climbing",
  mtb: "Mountain biking",
  road: "Road biking",
  paddle: "Paddling",
  ski: "Skiing",
  conservation: "Conservation",
  chalet: "Chalet",
  club: "Clubwide",
} as const;
export type GroupKey = keyof typeof GROUPS;

type ActivityInfo = { label: string; emoji: string; group: GroupKey; levels: readonly [string, string, string] | null };

const FOOT = ["Easy", "Moderate", "Strenuous"] as const;
const SKILL = ["Beginner", "Intermediate", "Advanced"] as const;

export const ACTIVITIES = {
  hiking: { label: "Hiking", emoji: "🥾", group: "hike", levels: FOOT },
  backpacking: { label: "Backpacking", emoji: "🎒", group: "hike", levels: FOOT },
  snowshoe: { label: "Snowshoeing", emoji: "❄️", group: "hike", levels: FOOT },
  scrambling: { label: "Scrambling", emoji: "⛰️", group: "hike", levels: FOOT },
  climbing: { label: "Climbing", emoji: "🧗", group: "climb", levels: SKILL },
  biking: { label: "Road and gravel", emoji: "🚲", group: "road", levels: SKILL },
  mtb: { label: "Mountain biking", emoji: "🚵", group: "mtb", levels: SKILL },
  paddling: { label: "Paddling", emoji: "🛶", group: "paddle", levels: SKILL },
  skiing: { label: "Skiing", emoji: "⛷️", group: "ski", levels: SKILL },
  conservation: { label: "Conservation", emoji: "🌲", group: "conservation", levels: null },
  chalet: { label: "Chalet", emoji: "🏠", group: "chalet", levels: null },
  social: { label: "Social", emoji: "🔥", group: "club", levels: null },
  service: { label: "Service", emoji: "🛠️", group: "club", levels: null },
  meetings: { label: "Meetings", emoji: "📋", group: "club", levels: null },
} as const satisfies Record<string, ActivityInfo>;

export type ActivityKey = keyof typeof ACTIVITIES;
export const ACTIVITY_KEYS = Object.keys(ACTIVITIES) as ActivityKey[];
export const isActivity = (v: unknown): v is ActivityKey => typeof v === "string" && Object.hasOwn(ACTIVITIES, v);

/** The Spokane Mountaineers' 13 essentials, from spokanenordic.org/post/the-13-essentials-by-the-spokane-mountaineers. */
const THIRTEEN_ESSENTIALS = [
  "Extra food and water (at least 1 quart)",
  "Extra clothing that stays dry and blocks weather",
  "Matches in a waterproof case with striker, or a lighter",
  "Fire starter",
  "Paper topographic map",
  "Compass, and know how to use it",
  "Headlamp and spare batteries",
  "Whistle or signal mirror",
  "Pocket knife",
  "Emergency shelter (tarp, space blanket or bivy)",
  "First aid kit",
  "Toilet paper and trowel (blue bags on snow)",
  "Sun protection",
];
const BASIC_ESSENTIALS = ["Water and extra food", "Warm and waterproof layers", "Map and compass", "Headlamp and spare batteries", "Sun protection", "First aid kit", "Fire starter", "Knife", "Whistle", "Emergency shelter"];
const MOUNTAIN_ACTIVITIES: ActivityKey[] = ["hiking", "backpacking", "snowshoe", "scrambling", "climbing"];

/** The packing list an event shows when its leader includes the essentials. */
export const essentialsFor = (activity: ActivityKey) =>
  MOUNTAIN_ACTIVITIES.includes(activity) ? { name: "The 13 essentials", items: THIRTEEN_ESSENTIALS } : { name: "The essentials", items: BASIC_ESSENTIALS };

/** What someone may post. Meetings are for officers; social and service for anyone who leads trips, and officers. */
export function activitiesFor(m: { leads: ActivityKey[]; officerTitle: string | null; headsGroups: GroupKey[] }): ActivityKey[] {
  return ACTIVITY_KEYS.filter((k) => {
    if (k === "meetings") return !!m.officerTitle;
    if (k === "social" || k === "service") return m.leads.length > 0 || m.headsGroups.length > 0 || !!m.officerTitle;
    return m.leads.includes(k);
  });
}

export type Level = 1 | 2 | 3;
export const LEVEL_LABELS: Record<Level, string> = { 1: "Easy / beginner", 2: "Moderate / intermediate", 3: "Strenuous / advanced" };

export function levelLabel(activity: ActivityKey, level: number | null): string | null {
  const names = ACTIVITIES[activity].levels;
  return names && level ? (names[level - 1] ?? null) : null;
}

export const KINDS = { day: "Day trip", overnight: "Overnight", evening: "Evening", clinic: "Clinic" } as const;
export type KindKey = keyof typeof KINDS;

export type Levels = Partial<Record<ActivityKey, number>>;

/** Advice only: nothing in the app blocks a sign-up because of this. Null means no warning. */
export function levelWarning(activity: ActivityKey, eventLevel: number | null, levels: Levels): string | null {
  const needed = levelLabel(activity, eventLevel);
  if (!needed || !eventLevel) return null;
  const mine = levels[activity];
  const what = ACTIVITIES[activity].label.toLowerCase();
  if (!mine) return eventLevel === 1 ? null : `This is rated ${needed}, and your profile has no level for ${what} yet.`;
  if (mine >= eventLevel) return null;
  return `This is rated ${needed}. Your profile says ${levelLabel(activity, mine)} for ${what}.`;
}

/** "leading" is the trip leader's own record, which holds their waiver. It never takes a spot. */
export type Registration = "requested" | "attending" | "waitlist" | "declined" | "cancelled" | "leading";

/** The person who posted it, or a co-leader. */
export const isLeading = (memberId: number | undefined, e: { leaderId: number; coLeaders?: number[]; externalUrl?: string | null }) => memberId !== undefined && !e.externalUrl && (e.leaderId === memberId || !!e.coLeaders?.includes(memberId));

/** What a new sign-up becomes. Only people marked attending take a spot. */
export function signUpStatus(e: { mode: "open" | "approval"; capacity: number; attending: number }): Registration {
  if (e.mode === "approval") return "requested";
  return e.attending < e.capacity ? "attending" : "waitlist";
}
