import type { Client } from "@libsql/client";
import { getTableName, is } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import * as schema from "./schema";

const OURS = new Set(Object.values(schema).filter((t) => is(t, SQLiteTable)).map((t) => getTableName(t as SQLiteTable)));

/** Tables in this database that Switchback didn't create. Any at all means it is probably another project's database. */
export async function foreignTables(client: Client): Promise<string[]> {
  const { rows } = await client.execute("select name from sqlite_master where type = 'table'");
  return rows.map((r) => String(r.name)).filter((name) => !OURS.has(name) && !/^(sqlite_|libsql_|_)/.test(name));
}
