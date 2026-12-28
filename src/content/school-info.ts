// Invented schedules and handbook details for each school. Dates are "MM-DD" and repeat every year.
import type { ActivityKey } from "@/lib/activities";
import { addDays, pacificToMs, weekday } from "@/lib/pacific";

type Meeting = { day: number; from: string; to: string; what: string; where: string };
export type SchoolInfo = {
  activity: ActivityKey;
  /** Member id of who leads the school (see db/seed.ts). */
  director: number;
  /** Null when the school isn't being offered. */
  dates: { opens: string; first: string; last: string; everyWeeks?: number } | null;
  meets: Meeting[];
  learn: string[];
  bring: string[];
};

const meet = (day: number, from: string, to: string, what: string, where: string): Meeting => ({ day, from, to, what, where });
const klass = (day: number) => meet(day, "18:00", "20:30", "Class", "Community hall");
const field = (where: string, day = 6) => meet(day, "08:00", "16:00", "Field day", where);
const gym = (day: number) => meet(day, "18:00", "20:30", "Practice", "Climbing gym, downtown");
const info = (activity: ActivityKey, director: number, dates: SchoolInfo["dates"], meets: Meeting[], learn: string[], bring: string[]): SchoolInfo => ({ activity, director, dates, meets, learn, bring });
const on = (opens: string, first: string, last: string, everyWeeks?: number) => ({ opens, first, last, everyWeeks });

const ROPE = ["Harness", "Helmet", "Belay device and locking carabiners", "Climbing shoes"];
const HIKE = ["Sturdy boots", "The ten essentials", "Lunch and water"];

export const SCHOOL_INFO: Record<string, SchoolInfo> = {
  "backpack-school": info("backpacking", 2, on("02-01", "03-30", "05-22"), [klass(2), field("Riverside State Park")], ["Packing and fitting a pack", "Camp, stove and water treatment", "Map and compass", "Leave No Trace"], [...HIKE, "Backpack (some can be borrowed)", "Sleeping bag and pad for the final trip"]),
  "mountain-school": info("scrambling", 3, on("01-04", "02-23", "06-12"), [klass(2), field("Mount Spokane")], ["Snow travel and self-arrest", "Rope teams and crevasse rescue", "Rock movement and belaying", "Weather and avalanche awareness"], [...HIKE, "Ice axe and crampons", "Helmet and harness"]),
  "rock-school": info("climbing", 5, on("03-01", "04-13", "05-15"), [gym(2), field("Dishman Hills")], ["Knots and tying in", "Belaying", "Top-rope anchors", "Moving on rock"], ROPE),
  "sport-lead-school": info("climbing", 5, on("04-01", "05-05", "06-05"), [gym(3), field("Dishman Hills")], ["Clipping", "Catching lead falls", "Cleaning a route", "Judging when to come down"], [...ROPE, "Quickdraws"]),
  "multipitch-sport-school": info("climbing", 5, on("05-01", "06-09", "06-27"), [gym(3), field("Dishman Hills")], ["Building belays", "Managing ropes at a stance", "Rappelling in stages"], [...ROPE, "Quickdraws, slings and cordelette"]),
  "trad-lead-school": info("climbing", 5, on("05-15", "07-07", "08-14"), [gym(3), field("Dishman Hills")], ["Placing cams and nuts", "Judging rock quality", "Gear anchors"], [...ROPE, "A starter rack (some can be borrowed)"]),
  "alpine-climbing-school": info("climbing", 14, on("11-01", "01-14", "09-30", 4), [klass(4)], ["Planning alpine routes", "Moving fast on mixed ground", "Turnaround decisions"], ["Full alpine kit, agreed with your mentor"]),
  "ice-climbing-seminar": info("climbing", 5, on("12-01", "01-16", "01-31"), [field("Liberty Lake")], ["Ice tool technique", "Placing screws", "Staying warm while belaying"], [...ROPE, "Crampons and two ice tools", "Extra gloves"]),
  "aid-climbing-seminar": info("climbing", 14, on("07-01", "08-10", "08-28"), [gym(2), field("Dishman Hills")], ["Aid ladders", "Ascending a rope", "Hauling"], [...ROPE, "Aiders and ascenders"]),
  "high-angle-rescue": info("climbing", 14, on("08-01", "09-08", "09-26"), [gym(3), field("Dishman Hills")], ["Escaping the belay", "Raising and lowering a partner", "Calling for help"], [...ROPE, "Cordelette and two pulleys"]),
  "scramble-school": info("scrambling", 3, on("03-15", "04-29", "06-26"), [klass(4), field("Mount Spokane")], ["Route finding", "Footing on loose ground", "Spotting and hand lines"], [...HIKE, "Helmet"]),
  "wilderness-first-aid": info("service", 4, on("01-05", "02-06", "02-14"), [field("Community hall"), field("Community hall", 0)], ["Patient assessment", "Splinting and wound care", "Cold and heat illness", "Deciding when to evacuate"], ["Notebook", "Clothes that can get dirty", "Your first aid kit"]),
  "leadership-seminar": info("meetings", 9, on("01-15", "02-10", "02-10"), [klass(3)], ["Planning a trip", "Screening sign-ups", "Handling a problem on the day"], ["A notebook"]),
  "backcountry-skiing-101": info("skiing", 8, on("12-01", "01-09", "01-23"), [field("Mount Spokane")], ["Skinning and transitions", "Avalanche terrain basics", "Trip planning"], ["Skis or splitboard with skins", "Beacon, shovel and probe", "Helmet"]),
  "backcountry-ski-school": info("skiing", 8, on("12-01", "01-05", "02-27"), [klass(2), field("Mount Spokane")], ["Snowpack and forecasts", "Companion rescue", "Touring as a group"], ["Touring setup with skins", "Beacon, shovel and probe", "Helmet"]),
  "mtb-fundamentals": info("mtb", 6, null, [], ["Braking and body position", "Small obstacles"], ["Mountain bike in good repair", "Helmet", "Gloves"]),
  "mtb-intermediate": info("mtb", 6, null, [], ["Cornering", "Drops and rock rolls"], ["Mountain bike in good repair", "Helmet", "Knee pads"]),
};

/** This year's run, or next year's once this one has finished. Null when the school isn't offered. */
export function cycle(slug: string, today: string) {
  const d = SCHOOL_INFO[slug]?.dates;
  if (!d) return null;
  let year = Number(today.slice(0, 4));
  if (`${year}-${d.last}` < today) year++;
  // Applications for an early-year school open the autumn before.
  return { opens: `${d.opens > d.first ? year - 1 : year}-${d.opens}`, first: `${year}-${d.first}`, last: `${year}-${d.last}` };
}

/** Every dated meeting from today through `until`. */
export function sessions(slug: string, today: string, until: string) {
  const s = SCHOOL_INFO[slug];
  const c = cycle(slug, today);
  if (!c) return [];
  return s.meets.flatMap((m) => {
    const out: { date: string; startsAt: number; endsAt: number; meeting: Meeting }[] = [];
    for (let date = addDays(c.first, (m.day - weekday(c.first) + 7) % 7); date <= c.last && date <= until; date = addDays(date, 7 * (s.dates!.everyWeeks ?? 1))) {
      if (date >= today) out.push({ date, startsAt: pacificToMs(date, m.from)!, endsAt: pacificToMs(date, m.to)!, meeting: m });
    }
    return out;
  });
}

const DAYS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`; };
export const meetingLine = (m: Meeting, everyWeeks = 1) => `${m.what}: ${DAYS[m.day]}${everyWeeks > 1 ? `, every ${everyWeeks} weeks` : ""}, ${clock(m.from)} to ${clock(m.to)}, ${m.where}`;
