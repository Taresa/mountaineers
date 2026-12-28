import assert from "node:assert/strict";
import { test } from "node:test";
import { phoneOnEvent, phoneOnProfile, validPhone } from "./phone";

const owner = { id: 2, phone: "509-555-0152", hidden: false, hiddenItems: [] as string[], category: "regular" };
const event = { showPhone: true, status: "approved", endsAt: 100 };

test("visitors never get a number", () => {
  assert.equal(phoneOnProfile(undefined, owner), false);
  assert.equal(phoneOnEvent(undefined, event, owner, 0), false);
});
test("hidden, private and junior numbers stay with their owner", () => {
  for (const m of [{ ...owner, hiddenItems: ["phone"] }, { ...owner, hidden: true }, { ...owner, category: "junior" }]) {
    assert.equal(phoneOnProfile(1, m), false);
    assert.equal(phoneOnProfile(2, m), true);
  }
});
test("an event shows the number only if asked to, once approved and until it ends", () => {
  assert.equal(phoneOnEvent(1, event, owner, 0), true);
  assert.equal(phoneOnEvent(1, event, owner, 100), false);
  assert.equal(phoneOnEvent(1, { ...event, showPhone: false }, owner, 0), false);
  assert.equal(phoneOnEvent(1, { ...event, status: "cancelled" }, owner, 0), false);
});
test("a number needs an area code and no words", () => {
  assert.equal(validPhone("(509) 555-0152"), true);
  assert.equal(validPhone(""), true);
  assert.equal(validPhone("555-0152"), false);
  assert.equal(validPhone("call me 509-555-0152"), false);
});
