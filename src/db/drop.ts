/**
 * Removes this app's tables so a reset creates them fresh. Without this, `drizzle-kit push` fails on a table that
 * gained a column: it rebuilds the table and tries to copy the new column out of the old one.
 */
import { createClient } from "@libsql/client";
import { foreignTables } from "./foreign-tables";

async function main() {
  const client = createClient({ url: process.env.DATABASE_URL ?? "file:local.db", authToken: process.env.DATABASE_AUTH_TOKEN });
  const others = await foreignTables(client);
  if (others.length) throw new Error(`This database has tables from another project (${others.join(", ")}). Nothing was changed.`);
  const { rows } = await client.execute("select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like 'libsql_%'");
  // migrate() turns foreign keys off while it runs, so the order doesn't matter.
  await client.migrate(rows.map((r) => `drop table "${String(r.name)}"`));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : "Could not clear the database.");
  process.exit(1);
});
