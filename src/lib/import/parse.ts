// Turning what another organization publishes into a listing here. No network in this file.
import type { ActivityKey, KindKey } from "../activities";
import { pacificParts, pacificToMs } from "../pacific";

export type Listing = { title: string; startsAt: number; endsAt: number; area: string; description: string; url: string };

const AI_AGENTS = ["claudebot", "claude-web", "claude-user", "anthropic-ai"];

/** Whether robots.txt lets us fetch this path. With ai, a rule aimed at AI readers counts against us too. */
export function robotsAllows(robots: string, path: string, ai: boolean): boolean {
  const groups: { agents: string[]; rules: string[] }[] = [];
  let open = false;
  for (const line of robots.split(/\r?\n/)) {
    const m = /^\s*(user-agent|disallow|allow)\s*:\s*([^#]*)/i.exec(line);
    if (!m) continue;
    const [, field, value] = [m[0], m[1].toLowerCase(), m[2].trim()];
    if (field === "user-agent") {
      if (!open) groups.push({ agents: [], rules: [] });
      groups[groups.length - 1].agents.push(value.toLowerCase());
      open = true;
    } else {
      open = false;
      if (field === "disallow" && value) groups[groups.length - 1]?.rules.push(value);
    }
  }
  const mine = groups.filter((g) => g.agents.includes("*") || (ai && g.agents.some((a) => AI_AGENTS.includes(a))));
  const matches = (rule: string) => new RegExp(`^${rule.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")}`).test(path);
  return !mine.some((g) => g.rules.some(matches));
}

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", hellip: "…", rsquo: "’", lsquo: "‘", ndash: "–", mdash: "—" };
export const plain = (html: string) => html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Math.min(Number(n), 0x10ffff))).replace(/&(\w+);/g, (all, n) => NAMED[n] ?? all).replace(/\s+/g, " ").trim();

export const excerpt = (s: string, max = 220) => (s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/, "")}…`);

/** Only ever send people to the organization's own site. */
export function onSite(url: string, home: string): string | null {
  try {
    const [u, h] = [new URL(url, home), new URL(home)];
    const host = (x: URL) => x.hostname.replace(/^www\./, "");
    return (u.protocol === "https:" || u.protocol === "http:") && (host(u) === host(h) || host(u).endsWith(`.${host(h)}`)) ? u.href : null;
  } catch {
    return null;
  }
}

type Tribe = { title?: string; all_day?: boolean; start_date?: string; end_date?: string; utc_start_date?: string; utc_end_date?: string; url?: string; excerpt?: string; description?: string; venue?: { venue?: string; city?: string } | [] };

/** The Events Calendar, a common WordPress plugin, publishes this shape. */
export function fromTribe(json: unknown, home: string): Listing[] {
  const list = (json as { events?: Tribe[] } | null)?.events;
  if (!Array.isArray(list)) return [];
  return list.flatMap((e) => {
    // An all-day event has a date and no time, so it's kept as midnight here whatever zone the organization is in.
    const day = (date: string | undefined, time: string) => pacificToMs(date?.slice(0, 10) ?? "", time) ?? NaN;
    const start = e.all_day ? day(e.start_date, "00:00") : Date.parse(`${e.utc_start_date?.replace(" ", "T")}Z`);
    const end = e.all_day ? day(e.end_date, "23:59") : Date.parse(`${e.utc_end_date?.replace(" ", "T")}Z`);
    const url = e.url && onSite(e.url, home);
    if (!e.title || !url || !Number.isFinite(start)) return [];
    const venue = e.venue && !Array.isArray(e.venue) ? [e.venue.venue, e.venue.city].filter(Boolean).join(", ") : "";
    return [{ title: excerpt(plain(e.title), 100), startsAt: start, endsAt: end > start ? end : start + 7_200_000, area: excerpt(plain(venue), 60), description: excerpt(plain(e.excerpt || e.description || "")), url }];
  });
}

// Places within about 100 miles of Spokane, including north Idaho.
const SPOKANE_AREA = /spokane|cheney|medical lake|deer park|liberty lake|airway heights|colville|chewelah|newport|pullman|palouse|dishman|turnbull|coeur d.alene|post falls|hayden|rathdrum|sandpoint|priest lake|schweitzer|idaho panhandle/i;

/** For organizations that work far beyond us. A listing that names no nearby place is left out. */
export const inSpokaneArea = (l: Listing) => SPOKANE_AREA.test(`${l.title} ${l.area} ${l.description}`);

export function activityOf(text: string): ActivityKey {
  const t = text.toLowerCase();
  const has = (re: RegExp) => re.test(t);
  if (has(/trail (work|maintenance)|work part(y|ies)/)) return "conservation";
  if (has(/work day|volunteer|clean.?up|restoration/)) return "service";
  if (has(/snowshoe/)) return "snowshoe";
  if (has(/avalanche|snow pit|\bski|splitboard|snowpack/) && !has(/pint|party|fundraiser|auction|banquet/)) return "skiing";
  if (has(/kayak|canoe|paddl|\brow(ing)?\b|regatta/)) return "paddling";
  if (has(/climb|belay|boulder/)) return "climbing";
  if (has(/mountain bik|\bmtb\b/)) return "mtb";
  if (has(/\bbik|cycling|gravel/)) return "biking";
  if (has(/backpack/)) return "backpacking";
  if (has(/\bhik|\bwalk/)) return "hiking";
  return "social";
}

export function kindOf(title: string, startsAt: number, endsAt: number): KindKey {
  if (/class|course|clinic|level \d|fundamentals|workshop|seminar|training|awareness/i.test(title)) return "clinic";
  const [from, to] = [pacificParts(startsAt), pacificParts(endsAt)];
  // One day with no listed time runs midnight to midnight, which isn't a night out.
  if (endsAt - startsAt > 20 * 3_600_000 && !(from.time === "00:00" && from.date === to.date)) return "overnight";
  return from.time >= "17:00" ? "evening" : "day";
}
