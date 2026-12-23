import type { GroupKey } from "./activities";

/**
 * One color per activity group, used on the calendar and the event list. Written out in full so Tailwind finds them.
 * Color is never the only cue: events also carry the activity's emoji, and each view has a legend.
 */
export const GROUP_COLORS: Record<GroupKey, { tint: string; edge: string }> = {
  hike: { tint: "bg-emerald-100 text-emerald-950", edge: "border-l-emerald-700" },
  climb: { tint: "bg-red-100 text-red-950", edge: "border-l-red-700" },
  mtb: { tint: "bg-orange-100 text-orange-950", edge: "border-l-orange-600" },
  road: { tint: "bg-fuchsia-100 text-fuchsia-950", edge: "border-l-fuchsia-700" },
  paddle: { tint: "bg-cyan-100 text-cyan-950", edge: "border-l-cyan-700" },
  ski: { tint: "bg-indigo-100 text-indigo-950", edge: "border-l-indigo-700" },
  conservation: { tint: "bg-lime-200 text-lime-950", edge: "border-l-lime-600" },
  chalet: { tint: "bg-amber-200 text-amber-950", edge: "border-l-amber-700" },
  club: { tint: "bg-slate-200 text-slate-950", edge: "border-l-slate-600" },
};
