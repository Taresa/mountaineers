import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesProfile, recipients } from "./notify-rules";

test("each person once, not the one who did it", () => assert.deepEqual(recipients([1, 2, 2, 3, 1], 3), [1, 2]));
test("guests and blanks are left out", () => assert.deepEqual(recipients([1, null, undefined, 9], null, new Set([9])), [1]));

test("an event matches when it is an interest at or below their level", () => {
  const me = { interests: ["hiking" as const, "social" as const], levels: { hiking: 2 } };
  assert.equal(matchesProfile(me, { activity: "hiking", level: 2 }), true);
  assert.equal(matchesProfile(me, { activity: "hiking", level: 3 }), false);
  assert.equal(matchesProfile(me, { activity: "social", level: null }), true);
  assert.equal(matchesProfile(me, { activity: "climbing", level: 1 }), false);
  assert.equal(matchesProfile({ interests: ["hiking"], levels: {} }, { activity: "hiking", level: 2 }), false);
});
