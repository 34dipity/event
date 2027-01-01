import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { day, span } from "./schedule-values.ts";

test("spanning keeps the cancelled days of a span in their order", () => {
	ok("spanning" in domain);
	const cancelledDays = [day(10), day(0), day(9)];
	const made = domain.spanning({ ...span(0, 10), cancelledDays });
	cancelledDays.length = 0;
	ok(made.ok);
	deepStrictEqual(made.value.cancelledDays, [0, 9, 10]);
	const frozen = Object.freeze([day(3), day(2)]);
	const again = domain.spanning({ ...span(0, 10), cancelledDays: frozen });
	ok(again.ok);
	deepStrictEqual(again.value.cancelledDays, [2, 3]);
});
