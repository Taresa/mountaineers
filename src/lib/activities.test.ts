import assert from "node:assert/strict";
import { test } from "node:test";
import { activitiesFor } from "./activities";

test("meetings are for officers", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: "Secretary" }), ["social", "service", "meetings"]));
test("trip leaders can also host social and service events", () => assert.deepEqual(activitiesFor({ leads: ["hiking"], officerTitle: null }), ["hiking", "social", "service"]));
test("other members can't post", () => assert.deepEqual(activitiesFor({ leads: [], officerTitle: null }), []));
