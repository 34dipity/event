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

test("dayNumber and instant return a zero without a sign", () => {
	ok("dayNumber" in domain);
	strictEqual(domain.dayNumber(-0), 0);
	strictEqual(domain.instant(-0), 0);
	strictEqual(domain.dayOf({ year: 1970, month: 1, day: 1 }), 0);
	const start = domain.instant(-32_400_000);
	ok(start !== undefined);
	strictEqual(domain.dayInJapan(start), 0);
});

test("dayInJapan agrees with the Asia/Tokyo calendar from 1970 to 2100", async () => {
	ok("dayInJapan" in domain);
	const midnightInJapan = 54_000_000;
	await assert(
		property(integer({ min: 0, max: 4_102_444_800_000 }), (milliseconds) => {
			const instant = domain.instant(milliseconds);
			ok(instant !== undefined);
			const expected =
				Temporal.Instant.fromEpochMilliseconds(milliseconds).toZonedDateTimeISO(
					"Asia/Tokyo",
				);
			deepStrictEqual(domain.civilDate(domain.dayInJapan(instant)), {
				year: expected.year,
				month: expected.month,
				day: expected.day,
			});
		}),
		{ numRuns: 2000, examples: [[midnightInJapan - 1], [midnightInJapan]] },
	);
});

test("civilDate agrees with the ISO calendar for every day number", async () => {
	ok("civilDate" in domain);
	const epoch = Temporal.PlainDate.from("1970-01-01");
	await assert(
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

function temporalDay(date: domain.CivilDate): number | undefined {
	try {
		const epoch = Temporal.PlainDate.from("1970-01-01");
		const found = Temporal.PlainDate.from(date, { overflow: "reject" });
		const days = epoch.until(found, { largestUnit: "days" }).days;
		return Math.abs(days) <= 100_000_000 ? days : undefined;
	} catch {
		return undefined;
	}
}

test("dayOf agrees with Temporal.PlainDate for every calendar date", async () => {
	ok("dayOf" in domain);
	const leapDays: [number, number, number][] = [
		[2024, 2, 29],
		[2027, 2, 29],
		[1900, 2, 29],
		[2000, 2, 29],
	];
	await assert(
		property(
			integer({ min: -280_000, max: 280_000 }),
			integer({ min: 0, max: 13 }),
			integer({ min: 0, max: 32 }),
			(year, month, day) => {
				const date = { year, month, day };
				strictEqual(domain.dayOf(date), temporalDay(date));
			},
		),
		{ numRuns: 4000, examples: leapDays },
	);
});

test("dayOf refuses a date that is not a whole calendar date", () => {
	ok("dayOf" in domain);
	strictEqual(domain.dayOf({ year: 2027, month: 1, day: 1 }), 20_819);
	strictEqual(domain.dayOf({ year: 2027, month: 1.5, day: 1 }), undefined);
	strictEqual(domain.dayOf({ year: Number.NaN, month: 1, day: 1 }), undefined);
	const part = Number.EPSILON;
	const refused = [
		{ year: 2027, month: 1.01, day: 1 },
		{ year: 2027, month: 2.999, day: 1 },
		{ year: 2027, month: 1, day: 1 + part },
		{ year: 2027, month: 1, day: 1 - part },
		{ year: 1 + part, month: 3, day: 1 },
		{ year: 1 - part / 2, month: 3, day: 1 },
	];
	for (const date of refused) {
		strictEqual(domain.dayOf(date), undefined);
	}
});
