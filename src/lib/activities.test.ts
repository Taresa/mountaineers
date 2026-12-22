import assert from "node:assert/strict";
import { test } from "node:test";
import { activitiesFor } from "./activities";

test("meetings are for officers", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: "Secretary", headsGroups: [] }), ["social", "service", "meetings"]));
test("trip leaders can also host social and service events", () => assert.deepEqual(activitiesFor({ leads: ["hiking"], officerTitle: null, headsGroups: [] }), ["hiking", "social", "service"]));
test("group leaders can host social and service events without leading trips", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: null, headsGroups: ["hike"] }), ["social", "service"]));
test("other members can't post", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: null, headsGroups: [] }), []));
