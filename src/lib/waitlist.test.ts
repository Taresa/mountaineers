import assert from "node:assert/strict";
import { test } from "node:test";
import { moveInLine, nextFromWaitlist } from "./waitlist";

const waiting = [{ id: 1 }, { id: 2 }, { id: 3 }];

test("the longest wait gets the free spot", () => {
  assert.deepEqual(nextFromWaitlist(waiting, 1), [{ id: 1 }]);
});

test("someone just moved to the waitlist doesn't get their spot back", () => {
  assert.deepEqual(nextFromWaitlist(waiting, 1, 1), [{ id: 2 }]);
  assert.deepEqual(nextFromWaitlist([{ id: 1 }], 1, 1), []);
});

test("no free spots, nobody moves up", () => {
  assert.deepEqual(nextFromWaitlist(waiting, 0), []);
  assert.deepEqual(nextFromWaitlist(waiting, -2), []);
});

const line = [{ id: 1, signedUpAt: 10 }, { id: 2, signedUpAt: 20 }, { id: 3, signedUpAt: 30 }];

test("a leader moves someone one place up or down", () => {
  assert.deepEqual(moveInLine(line, 3, "up"), [{ id: 3, signedUpAt: 20 }, { id: 2, signedUpAt: 30 }]);
  assert.deepEqual(moveInLine(line, 1, "down"), [{ id: 2, signedUpAt: 10 }, { id: 1, signedUpAt: 20 }]);
});

test("the ends of the line don't move further, and a stranger moves nobody", () => {
  assert.deepEqual(moveInLine(line, 1, "up"), []);
  assert.deepEqual(moveInLine(line, 3, "down"), []);
  assert.deepEqual(moveInLine(line, 9, "up"), []);
});

test("people who signed up at the same moment can still swap", () => {
  const same = [{ id: 1, signedUpAt: 10 }, { id: 2, signedUpAt: 10 }];
  assert.deepEqual(moveInLine(same, 2, "up"), [{ id: 1, signedUpAt: 11 }]);
});

test("a plus-one never gets a spot without their host", () => {
  const line = [{ id: 1, memberId: 11, hostId: 10 }, { id: 2, memberId: 20, hostId: null }];
  assert.deepEqual(nextFromWaitlist(line, 1).map((r) => r.id), [2]);
  assert.deepEqual(nextFromWaitlist(line, 1, undefined, new Set([10])).map((r) => r.id), [1]);
  const together = [{ id: 3, memberId: 10, hostId: null }, { id: 4, memberId: 11, hostId: 10 }];
  assert.deepEqual(nextFromWaitlist(together, 2).map((r) => r.id), [3, 4]);
});
