import assert from "node:assert/strict";
import { test } from "node:test";
import { eventSpaceRules } from "./space-rules";

const event = { status: "approved", isPublic: true, openSignup: true, externalUrl: null, leaderId: 1 };

test("visitors can chat only where they can attend, and never upload", () => {
  assert.deepEqual(eventSpaceRules(event, undefined, false), { chat: true, upload: false, allFiles: false });
  assert.deepEqual(eventSpaceRules({ ...event, openSignup: false }, undefined, false), { chat: false, upload: false, allFiles: false });
  assert.equal(eventSpaceRules({ ...event, isPublic: false, openSignup: false }, undefined, false), null);
  assert.equal(eventSpaceRules({ ...event, status: "pending" }, undefined, false), null);
});

test("members share on published events", () => {
  assert.deepEqual(eventSpaceRules(event, 2, false), { chat: true, upload: true, allFiles: true });
});

test("before approval, only whoever posted it uploads", () => {
  const pending = { ...event, status: "pending" };
  assert.equal(eventSpaceRules(pending, 1, true)?.upload, true);
  assert.equal(eventSpaceRules(pending, 3, true)?.upload, false);
  assert.equal(eventSpaceRules(pending, 2, false), null);
});

test("cancelled and partner events have no space", () => {
  assert.equal(eventSpaceRules({ ...event, status: "cancelled" }, 1, true), null);
  assert.equal(eventSpaceRules({ ...event, externalUrl: "https://example.org" }, 1, true), null);
});
