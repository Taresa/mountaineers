import assert from "node:assert/strict";
import { test } from "node:test";
import { ageOn, EMPTY_APPLICATION, STEP_OF, toCents, totalCents, validateApplication, type Application, membershipStatus } from "./membership";

const today = "2026-12-21";
const good: Application = {
  ...EMPTY_APPLICATION, firstName: "Avery", lastName: "Stone", email: "avery@example.com", phone: "509-555-0100", street: "1 Demo St", city: "Spokane",
  zip: "99201", category: "regular", adultConfirmed: true, acceptRelease: true, acceptTerms: true, acceptElectronic: true, signature: "avery  stone",
};
const errs = (o: Partial<Application>) => Object.keys(validateApplication({ ...good, ...o }, today)).sort();

test("a complete application passes", () => assert.deepEqual(errs({}), []));

test("an empty one reports every required field, each on a known step", () => {
  const e = validateApplication(EMPTY_APPLICATION, today);
  assert.ok(Object.keys(e).length >= 12);
  for (const k of Object.keys(e)) assert.notEqual(STEP_OF[k as keyof Application], undefined, k);
});

test("age rules at the boundaries", () => {
  assert.equal(ageOn("1959-12-21", today), 67);
  assert.equal(ageOn("1959-12-22", today), 66);
  assert.deepEqual(errs({ category: "senior", birthDate: "1959-12-21" }), []);
  assert.deepEqual(errs({ category: "senior", birthDate: "1959-12-22" }), ["birthDate"]);
  const g = { guardianName: "Sam Stone", guardianSignature: "Sam Stone" };
  assert.deepEqual(errs({ category: "junior", birthDate: "2011-12-21", ...g }), []);
  assert.deepEqual(errs({ category: "junior", birthDate: "2011-12-22", ...g }), ["birthDate"]);
  assert.deepEqual(errs({ category: "junior", birthDate: "2008-12-21", ...g }), ["birthDate"]);
  assert.deepEqual(errs({ category: "junior", birthDate: "2010-01-01" }), ["guardianName", "guardianSignature"]);
});

test("each category asks for its own proof", () => {
  assert.deepEqual(errs({ category: "student" }), ["proofConfirmed"]);
  assert.deepEqual(errs({ category: "associate" }), ["proofConfirmed"]);
  assert.deepEqual(errs({ category: "household" }), ["householdMember"]);
  assert.deepEqual(errs({ adultConfirmed: false }), ["adultConfirmed"]);
});

test("the signature must match the name", () => {
  assert.deepEqual(errs({ signature: "Someone Else" }), ["signature"]);
  assert.deepEqual(errs({ signature: "" }), ["signature"]);
});

test("money", () => {
  assert.equal(toCents("12.50"), 1250);
  assert.equal(toCents("$8"), 800);
  assert.equal(toCents(""), 0);
  assert.equal(toCents("-5"), null);
  assert.equal(totalCents(good), 5500);
  assert.equal(totalCents({ ...good, isNew: false, category: "household", conservation: "5", other: "10.25" }), 4025);
  assert.deepEqual(errs({ conservation: "4", learning: "lots" }), ["conservation", "learning"]);
});

test("membership is current through its renewal date", () => {
  assert.equal(membershipStatus("2027-01-31", "2027-01-31"), "current");
  assert.equal(membershipStatus("2027-01-31", "2027-02-01"), "lapsed");
});
