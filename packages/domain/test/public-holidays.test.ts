import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day } from "./schedule-values.ts";

test("publicHolidays keeps a period and its holidays in order", () => {
	ok("publicHolidays" in domain);
	const days = [9, 4, 31].map(day);
	const fields = { ...between(4, 31), days, note: "left out" };
	const made = domain.publicHolidays(fields);
	days.push(day(20));
	const kept = { ...between(4, 31), days: [4, 9, 31] };
	deepStrictEqual(made, { ok: true, value: kept });
	const none = { ...between(4, 4), days: [] };
	deepStrictEqual(domain.publicHolidays(none), { ok: true, value: none });
});

test("publicHolidays names the first reason in its stated order", () => {
	ok("publicHolidays" in domain);
	const refused: [[number, number], number[], domain.PublicHolidaysRefusal][] =
		[
			[[5, 4], [], "last-before-first"],
			[[5, 4], [5, 5], "last-before-first"],
			[[4, 31], [9, 3], "holiday-outside-period"],
			[[4, 31], [32, 9], "holiday-outside-period"],
			[[4, 31], [32, 32], "holiday-outside-period"],
			[[4, 31], [9, 4, 9], "holiday-repeated"],
		];
	for (const [[first, last], days, reason] of refused) {
		const fields = { ...between(first, last), days: days.map(day) };
		const made = domain.publicHolidays(fields);
		deepStrictEqual(made, { ok: false, reason });
	}
});
