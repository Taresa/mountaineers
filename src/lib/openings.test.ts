import assert from "node:assert/strict";
import { test } from "node:test";
import { canCall, groupOpenings, inSlot, leadersFor, OPENING_ACTIVITIES, type Slot } from "./openings";

const theo = { id: 3, leads: ["hiking" as const], headsGroups: ["hike" as const] };
const ready = { activity: "hiking" as const, count: 5, called: false, covered: false };

test("only the group's leader can call, once five are in and nothing is planned", () => {
  assert.equal(canCall(theo, ready), true);
  assert.equal(canCall(theo, { ...ready, count: 4 }), false);
  assert.equal(canCall(theo, { ...ready, called: true }), false);
  assert.equal(canCall(theo, { ...ready, covered: true }), false);
  assert.equal(canCall(theo, { ...ready, activity: "climbing" }), false);
  assert.equal(canCall({ ...theo, headsGroups: [] }, ready), false);
});

test("the call goes to that activity's leaders, not the sender", () => {
  const marisol = { id: 2, leads: ["hiking" as const], headsGroups: [] };
  const dana = { id: 5, leads: ["climbing" as const], headsGroups: [] };
  assert.deepEqual(leadersFor([marisol, theo, dana], "hiking", 3), [marisol]);
});

test("names are grouped by activity, date and time frame", () => {
  const rows: Slot[] = [
    { activity: "hiking", date: "2027-01-03", slot: "morning" },
    { activity: "hiking", date: "2027-01-02", slot: "afternoon" },
    { activity: "hiking", date: "2027-01-03", slot: "morning" },
    { activity: "hiking", date: "2027-01-02", slot: "morning" },
  ];
  assert.deepEqual(groupOpenings(rows).map((g) => [g.date, g.slot, g.rows.length]), [["2027-01-02", "morning", 1], ["2027-01-02", "afternoon", 1], ["2027-01-03", "morning", 2]]);
});

test("a trip covers a time frame by when it starts", () => {
  assert.equal(inSlot("morning", "08:30"), true);
  assert.equal(inSlot("morning", "13:00"), false);
  assert.equal(inSlot("afternoon", "12:00"), true);
  assert.equal(inSlot("evening", "17:30"), true);
  assert.equal(inSlot("day", "18:00"), true);
});

test("a described request doesn't wait for five names", () => {
  assert.equal(canCall(theo, { ...ready, count: 1, asked: true }), true);
  assert.equal(canCall(theo, { ...ready, count: 1, asked: true, called: true }), false);
});

test("social and service events can be asked for, meetings can't", () => {
  assert.ok(OPENING_ACTIVITIES.includes("social"));
  assert.ok(!OPENING_ACTIVITIES.includes("meetings"));
  assert.ok(OPENING_ACTIVITIES.includes("snowshoe"));
});
