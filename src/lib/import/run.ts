import { and, gte, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { extractEvents } from "../ai/extract-events";
import { sampleModeForced } from "../ai/sample-mode";
import { pacificParts } from "../pacific";
import { fromTribe, robotsAllows, type Listing } from "./parse";
import { SOURCES, type Source } from "./sources";

// A generic name, with nothing personal in it.
const AGENT = "MountaineersDemoBot/1.0";
const AI_PAGES_PER_DAY = 40;
export type SourceReport = { name: string; added: number; note: string };

async function get(url: string): Promise<{ status: number; body: string } | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(15_000), cache: "no-store" });
    return { status: res.status, body: (await res.text()).slice(0, 2_000_000) };
  } catch {
    return null;
  }
}

async function read(source: Source): Promise<Listing[] | string> {
  const ai = source.kind === "page";
  if (ai) {
    if (sampleModeForced()) return "Needs the AI, which is off.";
    const used = await db.$count(schema.aiCalls, and(eq(schema.aiCalls.kind, "import"), gte(schema.aiCalls.at, Date.now() - 86_400_000)));
    if (used >= AI_PAGES_PER_DAY) return "Today's AI limit is used up.";
  }
  const robots = await get(new URL("/robots.txt", source.home).href);
  if (!robots) return "Couldn't reach the site.";
  const url = new URL(source.events);
  if (!robotsAllows(robots.status === 200 ? robots.body : "", url.pathname + url.search, ai)) return ai ? "The site asks AI readers to stay out." : "The site asks programs to stay out.";
  const page = await get(source.events);
  if (!page || page.status !== 200) return "Couldn't read the events page.";
  if (source.kind === "feed") {
    try {
      return fromTribe(JSON.parse(page.body), source.home);
    } catch {
      return "The feed couldn't be read.";
    }
  }
  await db.insert(schema.aiCalls).values({ kind: "import", at: Date.now() });
  return (await extractEvents(page.body, source.events, source.home, pacificParts(Date.now()).date)) ?? "The AI couldn't read the page.";
}

/** Reads every source. Each result is either listings or the reason there are none. */
export const readSources = () => Promise.all(SOURCES.map(async (source) => ({ source, result: await read(source) })));
