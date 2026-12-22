// Phone and desktop alerts through OneSignal. Without both keys this does nothing, and notifications stay in the app.
import { and, eq, gte } from "drizzle-orm";
import { headers } from "next/headers";
import { db, schema } from "@/db";
import { pushBody, pushId } from "./push-message";

const DAILY_LIMIT = Number(process.env.PUSH_DAILY_LIMIT ?? 50);

/** Set only when alerts can actually be sent. The App ID is public; the key never leaves the server. */
export const pushAppId = () => (process.env.ONESIGNAL_APP_ID && process.env.ONESIGNAL_API_KEY ? process.env.ONESIGNAL_APP_ID : null);

/** Best effort: a failed alert never fails the action that asked for it. */
export async function push(memberIds: number[], title: string, message: string, path: string): Promise<void> {
  const appId = pushAppId();
  if (!appId || !memberIds.length) return;
  try {
    // Anyone on the public demo can trigger these, so there is a cap.
    const sent = await db.$count(schema.aiCalls, and(eq(schema.aiCalls.kind, "push"), gte(schema.aiCalls.at, Date.now() - 86_400_000)));
    if (sent >= DAILY_LIMIT) return;
    await db.insert(schema.aiCalls).values({ kind: "push", at: Date.now() });
    const origin = (await headers()).get("origin");
    const res = await fetch("https://api.onesignal.com/notifications", {
      method: "POST",
      headers: { Authorization: `Key ${process.env.ONESIGNAL_API_KEY}`, "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(pushBody(appId, memberIds.map(pushId), title, message, origin ? new URL(path, origin).href : undefined)),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error(`OneSignal returned ${res.status}`);
  } catch (e) {
    console.error(`Alert not sent: ${e instanceof Error ? e.name : "unknown error"}`);
  }
}
