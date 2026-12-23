import assert from "node:assert/strict";
import { test } from "node:test";
import { ACTIVITY_KEYS } from "./activities";
import { activitiesIn, GROUP_KEYS, inGroup, isAutomatic } from "./groups";

test("there are nine approval routes, and every activity belongs to exactly one", () => {
  assert.equal(GROUP_KEYS.length, 9);
  assert.deepEqual(GROUP_KEYS.flatMap(activitiesIn).sort(), [...ACTIVITY_KEYS].sort());
});
test("road and mountain biking are approved separately", () => {
  assert.deepEqual(activitiesIn("road"), ["biking"]);
  assert.deepEqual(activitiesIn("mtb"), ["mtb"]);
});
test("everyone is in Conservation and nobody else's group", () => {
  assert.ok(isAutomatic("conservation") && inGroup("conservation", []));
  assert.ok(!inGroup("hike", []) && inGroup("hike", ["hike"]));
});
