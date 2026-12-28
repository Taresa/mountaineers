import assert from "node:assert/strict";
import { test } from "node:test";
import { SCHOOL_INFO, cycle, sessions } from "@/content/school-info";
import { SCHOOLS } from "@/content/schools";
import { weekday } from "./pacific";

test("every school has details", () => assert.deepEqual(SCHOOLS.filter((s) => !SCHOOL_INFO[s.slug]), []));
test("a finished run moves to next year, and applications can open the autumn before", () => {
  assert.deepEqual(cycle("backcountry-skiing-101", "2027-02-01"), { opens: "2027-12-01", first: "2028-01-09", last: "2028-01-23" });
  assert.deepEqual(cycle("rock-school", "2026-12-27"), { opens: "2027-03-01", first: "2027-04-13", last: "2027-05-15" });
});
test("sessions fall on the meeting days, from today on", () => {
  const all = sessions("rock-school", "2027-04-20", "2027-12-31");
  assert.ok(all.length > 0 && all.every((s) => s.date >= "2027-04-20" && s.date <= "2027-05-15" && weekday(s.date) === s.meeting.day));
  assert.deepEqual(sessions("mtb-fundamentals", "2027-01-01", "2027-12-31"), []);
});
