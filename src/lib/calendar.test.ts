import assert from "node:assert/strict";
import { test } from "node:test";
import { eventsByDay, weekOf } from "./calendar";
import { pacificToMs } from "./pacific";

const at = (date: string, time: string) => pacificToMs(date, time)!;

test("a week runs Sunday to Saturday, across a month and year end", () => {
  assert.deepEqual(weekOf("2027-01-01"), ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
});

test("a trip over several days is on each day, in Pacific time", () => {
  const overnight = { id: 1, startsAt: at("2027-01-02", "09:00"), endsAt: at("2027-01-04", "14:00") };
  const evening = { id: 2, startsAt: at("2027-01-02", "21:00"), endsAt: at("2027-01-02", "23:00") };
  const days = eventsByDay([evening, overnight]);
  assert.deepEqual([...days.keys()], ["2027-01-02", "2027-01-03", "2027-01-04"]);
  assert.deepEqual(days.get("2027-01-02")!.map((e) => e.id), [1, 2]);
});
