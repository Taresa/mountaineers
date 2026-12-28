import assert from "node:assert/strict";
import { test } from "node:test";
import { matchPages } from "./match-pages";

const pages = [
  { href: "/a", title: "Our cabin", about: "For members", words: "parking rules" },
  { href: "/b", title: "Dog policy", about: "When dogs may come", words: "never inside the cabin" },
];
test("every word has to match, and titles come first", () => {
  assert.deepEqual(matchPages("cabin", pages).map((p) => p.href), ["/a", "/b"]);
  assert.deepEqual(matchPages("dog cabin", pages).map((p) => p.href), ["/b"]);
  assert.deepEqual(matchPages("the parking", pages).map((p) => p.href), ["/a"]);
  assert.deepEqual(matchPages("kayak", pages), []);
  assert.deepEqual(matchPages("  ", pages), []);
});
