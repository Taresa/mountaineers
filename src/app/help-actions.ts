"use server";

import { and, eq, gte } from "drizzle-orm";
import { db, schema } from "@/db";
import { answerFromHelp } from "@/lib/ai/help";
import { sampleModeForced } from "@/lib/ai/sample-mode";
import { findArticles } from "@/lib/help-search";

export type HelpResult =
  | { ok: false; error: string }
  | { ok: true; by: "ai"; answer: string | null; slugs: string[] }
  | { ok: true; by: "rules"; why: "off" | "limit" | "unavailable"; slugs: string[] };

const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT ?? 50);

export async function askHelp(input: string): Promise<HelpResult> {
  const question = String(input).trim();
  if (question.length < 3 || question.length > 200) return { ok: false, error: "Ask a question of up to 200 characters." };
  const matches = (why: "off" | "limit" | "unavailable"): HelpResult => ({ ok: true, by: "rules", why, slugs: findArticles(question).map((a) => a.slug) });
  if (sampleModeForced()) return matches("off");
  const { aiCalls } = schema;
  if ((await db.$count(aiCalls, and(eq(aiCalls.kind, "help"), gte(aiCalls.at, Date.now() - 86_400_000)))) >= DAILY_LIMIT) return matches("limit");
  await db.insert(aiCalls).values({ kind: "help", at: Date.now() });
  const result = await answerFromHelp(question);
  if (result === null) return matches("unavailable");
  return result === "uncovered" ? { ok: true, by: "ai", answer: null, slugs: [] } : { ok: true, by: "ai", ...result };
}
