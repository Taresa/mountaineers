import { ACTIVITIES, GROUPS, type ActivityKey, type GroupKey } from "@/lib/activities";
import { GROUP_COLORS } from "@/lib/group-colors";

/** Which color is which group, for the groups on screen. */
export function GroupLegend({ activities }: { activities: ActivityKey[] }) {
  const shown = new Set(activities.map((a) => ACTIVITIES[a].group));
  if (!shown.size) return null;
  return (
    <ul aria-label="Activity group colors" className="mb-3 flex flex-wrap gap-1.5">
      {(Object.keys(GROUPS) as GroupKey[]).filter((g) => shown.has(g)).map((g) => <li key={g} className={`rounded-md border-l-4 px-2 py-0.5 text-sm font-medium ${GROUP_COLORS[g].tint} ${GROUP_COLORS[g].edge}`}>{GROUPS[g]}</li>)}
    </ul>
  );
}
