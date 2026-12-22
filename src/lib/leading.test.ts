import assert from "node:assert/strict";
import { test } from "node:test";
import { isLeading } from "./activities";

test("the person who posted it and every co-leader are leading", () => {
  const e = { leaderId: 2, coLeaders: [3, 10] };
  assert.deepEqual([2, 3, 10, 1].map((id) => isLeading(id, e)), [true, true, true, false]);
  assert.equal(isLeading(undefined, e), false);
});
