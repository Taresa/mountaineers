import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContent } from "./editable";

const page = (href: string) => ({ title: "Our Chalet", intro: "A cabin.", sections: [{ heading: "", text: [], list: [], links: [{ label: "Link", href }] }] });

test("links can point at this site or a secure address", () => {
  for (const href of ["/schools", "https://example.com/a"]) assert.ok(checkContent("page", page(href)).ok, href);
});
test("script, plain and protocol-relative links are refused", () => {
  for (const href of ["javascript:alert(1)", "http://example.com", "//evil.example", "/\\evil.example", "data:text/html,x"]) assert.ok(!checkContent("page", page(href)).ok, href);
});
test("unknown fields are dropped and a title is required", () => {
  const r = checkContent("page", { ...page("/a"), membersOnly: false });
  assert.ok(r.ok && !("membersOnly" in r.content));
  assert.ok(!checkContent("page", { ...page("/a"), title: "" }).ok);
});
