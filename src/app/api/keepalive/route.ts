import { db, schema } from "@/db";

/** Run on every request. Without this the build could run the query once and serve a saved answer. */
export const dynamic = "force-dynamic";

/**
 * GET /api/keepalive: the cron job in vercel.json calls this once a day.
 *
 * Turso's free plan archives a database after 10 days of inactivity, and restoring it is manual.
 * Reading one row keeps the database in use. No password: it returns no data.
 */
export async function GET() {
  await db.select({ id: schema.events.id }).from(schema.events).limit(1);
  return Response.json({ ok: true, checkedAt: new Date().toISOString() });
}
