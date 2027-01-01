import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, integer, property } from "fast-check";
import * as domain from "../src/index.ts";

test("dayNumber accepts the whole days that Temporal.PlainDate represents", () => {
	ok("dayNumber" in domain);
	strictEqual(domain.dayNumber(0), 0);
	strictEqual(domain.dayNumber(-100_000_000), -100_000_000);
	strictEqual(domain.dayNumber(100_000_000), 100_000_000);
	strictEqual(domain.dayNumber(-100_000_001), undefined);
	strictEqual(domain.dayNumber(100_000_001), undefined);
	strictEqual(domain.dayNumber(0.5), undefined);
	strictEqual(domain.dayNumber(Number.NaN), undefined);
});

test("instant accepts the time values that ECMAScript represents", () => {
	ok("instant" in domain);
	strictEqual(domain.instant(0), 0);
	strictEqual(domain.instant(-8.64e15), -8.64e15);
	strictEqual(domain.instant(8.64e15), 8.64e15);
	strictEqual(domain.instant(-8.64e15 - 1), undefined);
	strictEqual(domain.instant(8.64e15 + 1), undefined);
	strictEqual(domain.instant(0.5), undefined);
	strictEqual(domain.instant(Number.NaN), undefined);
});

test("civilDate agrees with the ISO calendar for every day number", () => {
	ok("civilDate" in domain);
	const epoch = Temporal.PlainDate.from("1970-01-01");
	assert(
		property(integer({ min: -100_000_000, max: 100_000_000 }), (days) => {
			const day = domain.dayNumber(days);
			ok(day !== undefined);
			const expected = epoch.add({ days });
			deepStrictEqual(domain.civilDate(day), {
				year: expected.year,
				month: expected.month,
				day: expected.day,
			});
		}),
		{ numRuns: 2000 },
	);
});
