import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { judge } from "./day-by-day.ts";

test("selectDays agrees with a walk over each day in periods of up to 40 days", () => {
	ok("selectDays" in domain);
	strictEqual(judge(40), 3_617_600);
});
