import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, splitTags, suggestions, taggedIds } from "./mentions";

const people = [{ id: 1, name: "Robin Vale" }, { id: 2, name: "Marisol Quint" }, { id: 3, name: "Robin Valentine" }];

test("a full name after @ tags that person, once", () => {
  assert.deepEqual(taggedIds("@Robin Vale and @marisol quint, and @Robin Vale again", people), [1, 2]);
  assert.deepEqual(taggedIds("@Robin Valentine", people), [3]);
});

test("part names, run-on names, plain names and email addresses tag nobody", () => {
  assert.deepEqual(taggedIds("@Robin, @Robin Valeria, Robin Vale, me@Robin Vale", people), []);
});

test("the message keeps all its text when split", () => {
  const parts = splitTags("Hi @Robin Vale!", people);
  assert.equal(parts.map((p) => (typeof p === "string" ? p : p.text)).join(""), "Hi @Robin Vale!");
});

test("suggestions follow the last @ and completing fills in the name", () => {
  const names = people.map((p) => p.name);
  assert.deepEqual(suggestions("see you @mar", names), ["Marisol Quint"]);
  assert.deepEqual(suggestions("no tag here", names), []);
  assert.deepEqual(suggestions("me@mar", names), []);
  assert.equal(complete("see you @mar", "Marisol Quint"), "see you @Marisol Quint ");
});
