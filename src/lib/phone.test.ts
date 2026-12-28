import assert from "node:assert/strict";
import { test } from "node:test";
import { DAILY_REVEALS, overRevealLimit, phoneOnEvent, phoneOnProfile, validPhone } from "./phone";

const owner = { id: 2, phone: "509-555-0152", hidden: false, hiddenItems: [] as string[], category: "regular" };
const event = { showPhone: true, phoneSignupsOnly: false, status: "approved", endsAt: 100 };

test("visitors never get a number", () => {
  assert.equal(phoneOnProfile(undefined, owner), false);
  assert.equal(phoneOnEvent(undefined, event, owner, 0, false), false);
});
test("hidden, private and junior numbers stay with their owner", () => {
  for (const m of [{ ...owner, hiddenItems: ["phone"] }, { ...owner, hidden: true }, { ...owner, category: "junior" }]) {
    assert.equal(phoneOnProfile(1, m), false);
    assert.equal(phoneOnProfile(2, m), true);
  }
});
test("an event shows the number only if asked to, once approved and until it ends", () => {
  assert.equal(phoneOnEvent(1, event, owner, 0, false), true);
  assert.equal(phoneOnEvent(1, event, owner, 100, false), false);
  assert.equal(phoneOnEvent(1, { ...event, showPhone: false }, owner, 0, false), false);
  assert.equal(phoneOnEvent(1, { ...event, status: "cancelled" }, owner, 0, false), false);
});
test("a number needs an area code and no words", () => {
  assert.equal(validPhone("(509) 555-0152"), true);
  assert.equal(validPhone(""), true);
  assert.equal(validPhone("555-0152"), false);
  assert.equal(validPhone("call me 509-555-0152"), false);
});
test("a signed-up-only number goes to people with a spot", () => {
  const only = { ...event, phoneSignupsOnly: true };
  assert.equal(phoneOnEvent(1, only, owner, 0, false), false);
  assert.equal(phoneOnEvent(1, only, owner, 0, true), true);
});
test("the daily limit counts people, not clicks", () => {
  const full = Array.from({ length: DAILY_REVEALS }, (_, i) => i + 1);
  assert.equal(overRevealLimit(full, 999), true);
  assert.equal(overRevealLimit(full, 1), false);
  assert.equal(overRevealLimit(full.slice(1), 999), false);
});
