import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between } from "./schedule-values.ts";

function selected(
	selectors: readonly domain.DaySelector[],
	period: domain.DayRange,
): readonly number[] {
	const made = domain.selectDays(selectors, period);
	ok(made.ok);
	return made.value;
}

function days(first: number, last: number): domain.DaySelector {
	return { kind: "days", ...between(first, last) };
}

test("selectDays lists the days of its ranges once and in order", () => {
	ok("selectDays" in domain);
	const ranges = [days(9, 11), days(31, 31), days(10, 12), days(4, 4)];
	deepStrictEqual(selected(ranges, between(4, 31)), [4, 9, 10, 11, 12, 31]);
	deepStrictEqual(selected([], between(4, 4)), []);
});

test("selectDays refuses a period without a day or of more than 3,660 days", () => {
	ok("selectDays" in domain);
	const refused = [
		[between(5, 4), "last-before-first"],
		[between(0, 3660), "too-long"],
	] as const;
	for (const [period, reason] of refused) {
		const made = domain.selectDays([days(9, 8)], period);
		deepStrictEqual(made, { ok: false, reason });
	}
	deepStrictEqual(selected([], between(0, 3659)), []);
});

test("selectDays refuses a range that is reversed or outside its period", () => {
	ok("selectDays" in domain);
	const refused: [domain.DaySelector[], domain.SelectionRefusal][] = [
		[[days(3, 3), days(9, 8)], "range-reversed"],
		[[days(4, 31), days(3, 4)], "range-outside-period"],
		[[days(31, 32)], "range-outside-period"],
	];
	for (const [selectors, reason] of refused) {
		const made = domain.selectDays(selectors, between(4, 31));
		deepStrictEqual(made, { ok: false, reason });
	}
});

const EVERY = { kind: "weekday" } as const;

test("selectDays lists each weekday of its period", () => {
	ok("selectDays" in domain);
	const listed = [
		["monday", "4 11 18"],
		["tuesday", "5 12 19"],
		["wednesday", "6 13 20"],
		["thursday", "7 14 21"],
		["friday", "8 15 22"],
		["saturday", "9 16 23"],
		["sunday", "10 17"],
	] as const;
	for (const [weekday, expected] of listed) {
		const found = selected([{ ...EVERY, weekday }], between(4, 23));
		strictEqual(found.join(" "), expected);
	}
});
