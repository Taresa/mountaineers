import assert from "node:assert/strict";
import { test } from "node:test";
import { toQuery } from "../filters";
import { readWithRules } from "./search-rules";

const today = "2026-12-21"; // a Monday
const read = (t: string) => {
  const r = readWithRules(t, today, ["Mount Spokane", "Liberty Lake"]);
  return [toQuery(r.filter), r.notUsed.join(" ")];
};

test("reads common requests", () => {
  assert.deepEqual(read("Easy snowshoe this Sunday with spots left"), ["activity=snowshoe&level=1&from=2026-12-27&to=2026-12-27&open=1", ""]);
  assert.deepEqual(read("a moderate hike this weekend"), ["activity=hiking&level=2&from=2026-12-26&to=2026-12-27", ""]);
  assert.deepEqual(read("Something that fits my level near Mount Spokane"), ["q=Mount+Spokane&fits=1", ""]);
  assert.deepEqual(read("mountain biking on weekends"), ["activity=mtb&days=weekend", ""]);
  assert.deepEqual(read("kayaking or skiing next week"), ["activity=paddling,skiing&from=2026-12-28&to=2027-01-03", ""]);
  assert.deepEqual(read("next weekend"), ["from=2027-01-02&to=2027-01-03", ""]);
});

test("reads month names", () => {
  assert.deepEqual(read("snowshoe in January"), ["activity=snowshoe&from=2027-01-01&to=2027-01-31", ""]);
  assert.deepEqual(read("december hikes"), ["activity=hiking&from=2026-12-21&to=2026-12-31", ""]);
  assert.deepEqual(read("paddling in may"), ["activity=paddling&from=2027-05-01&to=2027-05-31", ""]);
});

test("a bike ride means either kind of biking", () => assert.deepEqual(read("bike rides"), ["activity=biking,mtb", ""]));

test("says what it didn't use", () => assert.deepEqual(read("dog friendly hikes"), ["activity=hiking", "dog friendly"]));

test("finds meetings", () => assert.deepEqual(read("board meeting"), ["activity=meetings", "board"]));

test("tells social and service events apart", () => {
  assert.deepEqual(read("potluck or party"), ["activity=social", ""]);
  assert.deepEqual(read("work party"), ["activity=service", ""]);
  assert.deepEqual(read("volunteer trail work"), ["activity=service", ""]);
});

test("leaves out what someone says they don't want", () => {
  const levels = (t: string) => readWithRules(t, today, []).filter.levels;
  assert.deepEqual(levels("nothing too hard on a weekend"), [1, 2]);
  assert.deepEqual(levels("not strenuous"), [1, 2]);
  assert.deepEqual(levels("I can't do hard hikes"), [1, 2]);
  assert.deepEqual(levels("nothing too easy"), [2, 3]);
  const activities = (t: string) => readWithRules(t, today, []).filter.activities;
  for (const t of ["no climbing please", "anything but climbing"]) {
    assert.ok(!activities(t).includes("climbing"), t);
    assert.ok(activities(t).includes("hiking"), t);
  }
  assert.ok(!activities("no skiing or paddling").some((a) => a === "skiing" || a === "paddling"));
  assert.ok(!activities("no biking").some((a) => a === "biking" || a === "mtb"));
  assert.deepEqual(activities("a hike, no climbing"), ["hiking"]);
});

test("a trail work party is service, not a social", () => {
  for (const t of ["trail work party", "work party", "trail work"]) assert.deepEqual(readWithRules(t, today, []).filter.activities, ["service"], t);
  assert.deepEqual(readWithRules("party", today, []).filter.activities, ["social"]);
});
