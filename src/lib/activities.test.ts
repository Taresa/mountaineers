import assert from "node:assert/strict";
import { test } from "node:test";
import { activitiesFor, essentialsFor } from "./activities";

test("meetings are for officers", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: "Secretary", headsGroups: [] }), ["social", "service", "meetings"]));
test("trip leaders can also host social and service events", () => assert.deepEqual(activitiesFor({ leads: ["hiking"], officerTitle: null, headsGroups: [] }), ["hiking", "social", "service"]));
test("group leaders can host social and service events without leading trips", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: null, headsGroups: ["hike"] }), ["social", "service"]));
test("other members can't post", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: null, headsGroups: [] }), []));

test("mountain activities get the 13 essentials", () => {
  for (const a of ["hiking", "backpacking", "snowshoe", "scrambling", "climbing"] as const) assert.equal(essentialsFor(a).items.length, 13, a);
  assert.equal(essentialsFor("paddling").items.length, 10);
});
