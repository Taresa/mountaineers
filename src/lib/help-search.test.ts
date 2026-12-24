import assert from "node:assert/strict";
import { test } from "node:test";
import { ARTICLES } from "@/content/help";
import { checkAnswer, findArticles } from "./help-search";

test("finds the waiver article", () => assert.equal(findArticles("How do I sign the waiver?")[0].slug, "waiver"));
test("returns nothing for an unrelated question", () => assert.deepEqual(findArticles("best pizza recipe"), []));
test("an answer that cites no real article is refused", () => {
  assert.equal(checkAnswer("Sure, just call us.", ["made-up"]), null);
  assert.deepEqual(checkAnswer(" Open Events. ", ["sign-up", "made-up"]), { answer: "Open Events.", slugs: ["sign-up"] });
});
test("slugs are unique", () => assert.equal(new Set(ARTICLES.map((a) => a.slug)).size, ARTICLES.length));

test("puts the article about the thing asked first", () => {
  assert.equal(findArticles("how do I sign up for a trip?")[0].slug, "sign-up");
  assert.equal(findArticles("how do I change my photo")[0].slug, "profile");
});
