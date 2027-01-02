import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { STATUSES } from "./schedule-values.ts";

test("takesPlace is false for a cancelled and for a postponed show alone", () => {
	ok("takesPlace" in domain);
	const answers = STATUSES.map((status) => [status, domain.takesPlace(status)]);
	deepStrictEqual(answers, [
		["scheduled", true],
		["cancelled", false],
		["postponed", false],
		["rescheduled", true],
		["movedOnline", true],
	]);
});
