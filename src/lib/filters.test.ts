import assert from "node:assert/strict";
import { test } from "node:test";
import { signUpStatus, levelWarning } from "./activities";
import { applyFilter, chips, cleared, EMPTY_FILTER, parseFilter, toQuery, type EventFilter, type EventRow } from "./filters";
import { addWeeks, pacificParts, pacificToMs, thisWeekend } from "./pacific";

const at = (d: string, t = "09:00") => pacificToMs(d, t)!;
const ev = (id: number, o: Partial<EventRow>): EventRow => ({
  id, title: `Event ${id}`, activity: "hiking", kind: "day", level: 1, startsAt: at("2027-01-02"), endsAt: at("2027-01-02", "15:00"), area: "Liberty Lake",
  location: "Trailhead", description: "", capacity: 10, attending: 0, mode: "open", isPublic: true, leaderId: 2, leaderName: "Marisol Quint", ...o,
});
const events = [
  ev(1, { level: 3, startsAt: at("2027-01-02") }), // Saturday
  ev(2, { activity: "snowshoe", level: 2, startsAt: at("2027-01-03"), attending: 10 }), // Sunday, full
  ev(3, { activity: "social", level: null, startsAt: at("2027-01-05", "18:00"), leaderId: 5 }), // Tuesday
  ev(4, { activity: "climbing", level: 1, startsAt: at("2027-01-09"), attending: 8 }),
];
const ctx = { levels: { hiking: 2, snowshoe: 2 }, myEventIds: new Set([4]) };
const ids = (f: Partial<EventFilter>) => applyFilter(events, { ...EMPTY_FILTER, ...f }, ctx).map((e) => e.id);
const parse = (q: string) => parseFilter(Object.fromEntries(new URLSearchParams(q)));

test("a filter survives the trip through the URL", () => {
  const f: EventFilter = {
    q: "mount spokane", activities: ["hiking", "snowshoe"], levels: [1, 3], fits: true, from: "2027-01-01", to: "2027-01-31", days: "weekend",
    leader: 2, organizer: "wta", open: true, mine: true, sort: "hardest", view: "calendar", month: "2027-01", span: "week", date: "2027-01-08",
  };
  assert.deepEqual(parse(toQuery(f)), f);
  assert.equal(toQuery(EMPTY_FILTER), "");
});

test("bad values in a link are dropped", () => {
  assert.deepEqual(parse("activity=flying&level=9&from=2027-02-31&leader=-1&sort=toString&month=2027-13&days=x"), EMPTY_FILTER);
});

test("each filter narrows the list", () => {
  assert.deepEqual(ids({}), [1, 2, 3, 4]);
  assert.deepEqual(ids({ activities: ["hiking", "climbing"] }), [1, 4]);
  assert.deepEqual(ids({ levels: [2, 3] }), [1, 2, 3]); // the unrated social stays
  assert.deepEqual(ids({ fits: true }), [2, 3, 4]);
  assert.deepEqual(ids({ from: "2027-01-03", to: "2027-01-05" }), [2, 3]);
  assert.deepEqual(ids({ days: "weekday" }), [3]);
  assert.deepEqual(ids({ open: true }), [1, 3, 4]);
  assert.deepEqual(ids({ mine: true }), [4]);
  assert.deepEqual(ids({ leader: 5 }), [3]);
  assert.deepEqual(ids({ q: "QUINT climbing" }), [4]);
});

test("sorting, with unrated events last", () => {
  assert.deepEqual(ids({ sort: "easiest" }), [4, 2, 1, 3]);
  assert.deepEqual(ids({ sort: "hardest" }), [1, 2, 4, 3]);
  assert.deepEqual(ids({ sort: "spots" }), [1, 3, 4, 2]);
});

test("list and calendar return the same events", () => {
  assert.deepEqual(ids({ levels: [1], view: "list" }), ids({ levels: [1], view: "calendar", month: "2027-02" }));
});

test("chips remove one thing, and clear keeps sort and view", () => {
  const f = parse("activity=hiking,climbing&from=2027-01-02&to=2027-01-02&sort=hardest&view=calendar");
  const c = chips(f, () => undefined);
  assert.equal(c.length, 3);
  assert.deepEqual(c[0].without.activities, ["climbing"]);
  assert.equal(c[2].without.from + c[2].without.to, "");
  assert.equal(toQuery(cleared(f)), "sort=hardest&view=calendar");
});

test("sign-ups and level warnings", () => {
  assert.equal(signUpStatus({ mode: "open", capacity: 2, attending: 1 }), "attending");
  assert.equal(signUpStatus({ mode: "open", capacity: 2, attending: 2 }), "waitlist");
  assert.equal(signUpStatus({ mode: "approval", capacity: 2, attending: 0 }), "requested");
  assert.equal(levelWarning("hiking", 2, { hiking: 2 }), null);
  assert.match(levelWarning("hiking", 3, { hiking: 2 })!, /Strenuous.*Moderate/);
  assert.match(levelWarning("climbing", 2, {})!, /no level/);
  assert.equal(levelWarning("social", null, {}), null);
});

test("dates: weekends, and weeks across a daylight-saving change", () => {
  assert.deepEqual(thisWeekend("2026-12-21"), { from: "2026-12-26", to: "2026-12-27" });
  assert.deepEqual(thisWeekend("2026-12-27"), { from: "2026-12-27", to: "2026-12-27" });
  assert.deepEqual(pacificParts(addWeeks(at("2027-03-10", "08:00"), 1)), { date: "2027-03-17", time: "08:00" });
});

test("the organizer filter separates our events from a partner's", () => {
  const theirs = { ...events[0], id: 999, sourceName: "Washington Trails Association" };
  const by = (organizer: string) => applyFilter([events[0], theirs], { ...EMPTY_FILTER, organizer }, ctx).map((e) => e.id);
  assert.deepEqual(by("wta"), [999]);
  assert.deepEqual(by("club"), [events[0].id]);
  assert.equal(parse("organizer=wta").organizer, "wta");
  assert.equal(parse("organizer=nobody").organizer, "");
});
