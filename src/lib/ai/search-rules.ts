import { ACTIVITY_KEYS, type ActivityKey, type Level } from "../activities";
import { EMPTY_FILTER, type EventFilter } from "../filters";
import { addDays, thisWeekend, weekday } from "../pacific";

/** What either reader (the AI model or the simple rules) understood from a sentence. */
export type SearchReading = { filter: EventFilter; notUsed: string[] };

const ACTIVITY_WORDS: Record<ActivityKey, RegExp> = {
  hiking: /\b(hik(e|es|ing)|walks?)\b/,
  backpacking: /\bbackpack(ing|s)?\b/,
  snowshoe: /\bsnow ?shoe(s|ing)?\b/,
  scrambling: /\bscrambl(e|es|ing)\b/,
  climbing: /\bclimb(s|ing)?\b/,
  biking: /\b(road|gravel) (bik(e|es|ing)|rides?)\b|\bgravel\b|\bcycling\b/,
  mtb: /\bmountain bik(e|es|ing)\b|\bmtb\b/,
  paddling: /\b(paddl(e|es|ing)|kayak(s|ing)?|canoe(s|ing)?)\b/,
  skiing: /\bski(s|ing)?\b/,
  social: /\b(socials?|potlucks?|part(y|ies))\b/,
  conservation: /\bconservation\b/,
  chalet: /\bchalet\b/,
  service: /\b(service|trail work( part(y|ies))?|work part(y|ies)|volunteer(ing)?|clean ?ups?)\b/,
  meetings: /\b(meetings?)\b/,
};
const LEVEL_WORDS: [Level, RegExp][] = [
  [1, /\b(easy|beginner|gentle|mellow)\b/],
  [2, /\b(moderate|intermediate|medium)\b/],
  [3, /\b(strenuous|hard|advanced|challenging|tough)\b/],
];
// "no climbing", "not too hard", "anything but skiing or paddling": the words after these are left out, not asked for.
const ANY_BIKE = /\b(bik(e|es|ing)|rides?)\b/;
const EITHER = [...Object.values(ACTIVITY_WORDS), ANY_BIKE, ...LEVEL_WORDS.map(([, re]) => re)].map((re) => re.source).join("|");
const NEGATED = new RegExp(`\\b(no|not|nothing|except|without|avoid|skip|anything but|other than|don't want( to)?|don't like|(can't|cannot) do)( too| very| any| an?)? (${EITHER})( (or|nor) (${EITHER}))*`);

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const FILLER = new Set(
  "a an and any are at be can do event events find for from get give go going group i i'd im i'm in is it like looking me my near next of on or please show some something that the there this to trip trips want we what what's whats with would you".split(" "),
);

/**
 * The stand-in for the AI when it is switched off: plain pattern matching. It handles common phrasings and lists
 * the words it didn't use instead of guessing.
 */
export function readWithRules(text: string, today: string, areas: readonly string[]): SearchReading {
  const f: EventFilter = { ...EMPTY_FILTER };
  let rest = ` ${text.toLowerCase().replace(/[’]/g, "'").replace(/[.,!?;:"“”()]/g, " ").replace(/\s+/g, " ")} `;
  const take = (re: RegExp) => {
    if (!re.test(rest)) return false;
    rest = rest.replace(new RegExp(re.source, "g"), " ");
    return true;
  };

  const area = areas.find((a) => rest.includes(` ${a.toLowerCase()} `));
  if (area) {
    f.q = area;
    rest = rest.replace(area.toLowerCase(), " ");
  }

  const excluded: ActivityKey[] = [];
  const excludedLevels: Level[] = [];
  for (let m = rest.match(NEGATED); m; m = rest.match(NEGATED)) {
    const phrase = m[0];
    const named = ACTIVITY_KEYS.filter((k) => ACTIVITY_WORDS[k].test(phrase));
    if (ANY_BIKE.test(phrase) && !named.includes("mtb") && !named.includes("biking")) named.push("biking", "mtb");
    excluded.push(...named);
    excludedLevels.push(...LEVEL_WORDS.filter(([, re]) => re.test(phrase)).map(([l]) => l));
    rest = rest.replace(phrase, " ");
  }

  // "mountain biking" has to be read before "biking", and "work party" before "party", so specific patterns go first.
  const first: ActivityKey[] = ["mtb", "biking", "service"];
  const order = [...first, ...ACTIVITY_KEYS.filter((k) => !first.includes(k))];
  const found = order.filter((k) => take(ACTIVITY_WORDS[k]));
  if (take(/\b(bik(e|es|ing)|rides?)\b/) && !found.includes("mtb") && !found.includes("biking")) found.push("biking", "mtb");
  // The filters only say what to include, so leaving something out means including everything else.
  const wanted = found.length || !excluded.length ? found : ACTIVITY_KEYS;
  f.activities = ACTIVITY_KEYS.filter((k) => wanted.includes(k) && !excluded.includes(k));

  const asked = LEVEL_WORDS.filter(([, re]) => take(re)).map(([l]) => l);
  const levels: Level[] = asked.length || !excludedLevels.length ? asked : [1, 2, 3];
  f.levels = levels.filter((l) => !excludedLevels.includes(l));
  f.fits = take(/\b((fits?|match(es)?|suits?|at|for) )?(my|me) (level|ability)\b|\b(fits?|suits?) me\b/);
  f.open = take(/\b(with |still )?(has |have )?(open )?(spots?|space|room|openings?)( (left|open|available))?\b/);
  f.mine = take(/\bi'?m (signed up for|attending)\b|\bmy (events|trips|sign-?ups)\b/);

  if (take(/\bnext weekend\b/)) {
    const w = thisWeekend(today);
    const sat = weekday(today) === 0 ? addDays(today, 6) : addDays(w.from, 7);
    [f.from, f.to] = [sat, addDays(sat, 1)];
  } else if (take(/\bthis weekend\b/)) ({ from: f.from, to: f.to } = thisWeekend(today));
  else if (take(/\btoday\b/)) f.from = f.to = today;
  else if (take(/\btomorrow\b/)) f.from = f.to = addDays(today, 1);
  else if (take(/\bnext week\b/)) {
    f.from = addDays(today, ((8 - weekday(today)) % 7) || 7);
    f.to = addDays(f.from, 6);
  } else if (take(/\bthis week\b/)) [f.from, f.to] = [today, addDays(today, (7 - weekday(today)) % 7)];
  else if (take(/\b(this|next) month\b/)) [f.from, f.to] = [today, addDays(today, 30)];
  else {
    const day = DAYS.findIndex((d) => take(new RegExp(`\\b(this |on |next )?${d}\\b`)));
    if (day >= 0) f.from = f.to = addDays(today, (day - weekday(today) + 7) % 7);
    else {
      // "may" and "march" are ordinary words too, so those two need "in" in front.
      const month = MONTHS.findIndex((m) => take(new RegExp(m === "may" || m === "march" ? `\\bin ${m}\\b` : `\\b(in )?${m}\\b`)));
      if (month >= 0) {
        const year = Number(today.slice(0, 4)) + (month + 1 < Number(today.slice(5, 7)) ? 1 : 0);
        const first = `${year}-${String(month + 1).padStart(2, "0")}-01`;
        f.from = first < today ? today : first;
        f.to = new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10);
      }
    }
  }
  if (take(/\bweekends?\b/)) f.days = "weekend";
  else if (take(/\bweekdays?\b/)) f.days = "weekday";

  const notUsed = [...new Set(rest.split(" ").filter((w) => w && !FILLER.has(w)))];
  return { filter: f, notUsed };
}
