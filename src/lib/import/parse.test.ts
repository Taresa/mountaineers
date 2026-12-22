import assert from "node:assert/strict";
import { test } from "node:test";
import { activityOf, fromTribe, onSite, robotsAllows } from "./parse";

test("a site that blocks AI readers is only read through its feed", () => {
  const robots = "User-agent: ClaudeBot\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /wp-admin/\n";
  assert.equal(robotsAllows(robots, "/events/", true), false);
  assert.equal(robotsAllows(robots, "/events/", false), true);
  assert.equal(robotsAllows(robots, "/wp-admin/x", false), false);
  assert.equal(robotsAllows("", "/events", true), true);
});

test("a feed becomes listings that only link to the organization", () => {
  const home = "https://www.example.org";
  const base = { title: "Level 1 &amp; more", utc_start_date: "2027-01-08 02:00:00", utc_end_date: "2027-01-08 03:00:00", excerpt: "<p>Bring <b>gloves</b>.</p>", venue: [] as [] };
  const out = fromTribe({ events: [{ ...base, url: "https://example.org/e/1" }, { ...base, url: "https://elsewhere.com/e/2" }] }, home);
  assert.equal(out.length, 1);
  assert.equal(out[0].title, "Level 1 & more");
  assert.equal(out[0].description, "Bring gloves .");
  assert.equal(out[0].startsAt, Date.parse("2027-01-08T02:00:00Z"));
  assert.equal(onSite("javascript:alert(1)", home), null);
  assert.equal(fromTribe("nonsense", home).length, 0);
});

test("listings are sorted into the club's activities", () => {
  assert.equal(activityOf("Free Snow Pit Chat"), "skiing");
  assert.equal(activityOf("Highlander Pint Night Fundraiser | Avalanche"), "social");
  assert.equal(activityOf("Volunteer trail work day"), "service");
});
