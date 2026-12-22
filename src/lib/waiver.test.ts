import assert from "node:assert/strict";
import { test } from "node:test";
import { checkWaiver } from "./waiver";

const good = { emergencyName: "Sam Demo", emergencyPhone: "509-555-0100", agreed: true, signature: "avery  stone" };
const check = (patch: Partial<typeof good> = {}) => checkWaiver({ ...good, ...patch }, "Avery Stone", 1);

test("a complete waiver is signed", () => assert.equal(check().ok, true));
test("the signature has to match the registered name", () => assert.equal(check({ signature: "Someone Else" }).ok, false));
test("the box has to be ticked", () => assert.equal(check({ agreed: false }).ok, false));
test("an emergency contact is needed", () => {
  assert.equal(check({ emergencyName: " " }).ok, false);
  assert.equal(check({ emergencyPhone: "555" }).ok, false);
});
