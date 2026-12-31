import assert from "node:assert/strict";
import { test } from "node:test";
import { LEVEL_GUIDE } from "../content/levels";
import { ACTIVITIES, ACTIVITY_KEYS } from "./activities";

test("every activity with levels explains them, and no other activity does", () => {
  for (const k of ACTIVITY_KEYS) assert.equal(!!LEVEL_GUIDE[k]?.length, !!ACTIVITIES[k].levels, k);
});

test("every measure describes all three levels", () => {
  for (const tables of Object.values(LEVEL_GUIDE)) {
    for (const t of tables) for (const row of t.rows) assert.ok(row.length === 4 && row.every(Boolean), row[0]);
  }
});
