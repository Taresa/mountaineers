import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { foreignTables } from "./foreign-tables";

test("an empty database and our own tables are fine to reset", async () => {
  const client = createClient({ url: ":memory:" });
  assert.deepEqual(await foreignTables(client), []);
  await client.execute("create table members (id integer primary key autoincrement)");
  await client.execute("create table events (id integer)");
  assert.deepEqual(await foreignTables(client), []);
});

test("another project's tables are reported", async () => {
  const client = createClient({ url: ":memory:" });
  await client.execute("create table events (id integer)");
  await client.execute("create table donations (id integer)");
  assert.deepEqual(await foreignTables(client), ["donations"]);
});
