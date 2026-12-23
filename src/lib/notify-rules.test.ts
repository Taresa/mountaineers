import assert from "node:assert/strict";
import { test } from "node:test";
import { recipients } from "./notify-rules";

test("each person once, not the one who did it", () => assert.deepEqual(recipients([1, 2, 2, 3, 1], 3), [1, 2]));
test("guests and blanks are left out", () => assert.deepEqual(recipients([1, null, undefined, 9], null, new Set([9])), [1]));
