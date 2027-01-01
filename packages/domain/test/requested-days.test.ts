import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day, known } from "./schedule-values.ts";

const FURTHEST = 100_000_000;

test("rangeOf returns stated days as they stand", () => {
	ok("rangeOf" in domain);
	const today = day(20_820);
	for (const range of [
		between(20_827, 20_829),
		between(20_700, 20_700),
		{ first: day(20_700), last: undefined },
	]) {
		const found = domain.rangeOf({ kind: "days", ...range }, today);
		deepStrictEqual(found, range);
	}
});

test("rangeOf leaves the last day of the upcoming days open", () => {
	ok("rangeOf" in domain);
	for (const today of [20_820, -FURTHEST, FURTHEST]) {
		const found = domain.rangeOf({ kind: "upcoming" }, day(today));
		deepStrictEqual(found, { first: today, last: undefined });
	}
});

test("rangeOf gives today or tomorrow as a single day", () => {
	ok("rangeOf" in domain);
	const cases: [today: number, tomorrow: number][] = [
		[20_820, 20_821],
		[20_849, 20_850],
		[-1, 0],
		[-FURTHEST, 1 - FURTHEST],
		[FURTHEST - 1, FURTHEST],
		[FURTHEST, FURTHEST],
	];
	for (const [now, next] of cases) {
		const today = domain.rangeOf({ kind: "today" }, day(now));
		deepStrictEqual(today, { first: now, last: now });
		const tomorrow = domain.rangeOf({ kind: "tomorrow" }, day(now));
		deepStrictEqual(tomorrow, { first: next, last: next });
	}
});

test("lastDayOfMonth ends each month on its own last day", () => {
	ok("lastDayOfMonth" in domain);
	const cases: [year: number, month: number, length: number][] = [
		[2026, 12, 31],
		[2027, 1, 31],
		[2027, 2, 28],
		[2027, 4, 30],
		[2028, 2, 29],
		[2000, 2, 29],
		[2100, 2, 28],
		[1969, 12, 31],
	];
	for (const [year, month, length] of cases) {
		const dayOn = (date: number): domain.DayNumber =>
			known(domain.dayOf({ year, month, day: date }));
		for (const date of [1, 15, length - 1, length]) {
			strictEqual(domain.lastDayOfMonth(dayOn(date)), dayOn(length));
		}
	}
});

test("lastDayOfMonth ends the last month with the calendar", () => {
	ok("lastDayOfMonth" in domain);
	const cases: [day: number, last: number][] = [
		[FURTHEST, FURTHEST],
		[FURTHEST - 12, FURTHEST],
		[FURTHEST - 13, FURTHEST - 13],
		[-FURTHEST, 10 - FURTHEST],
	];
	for (const [value, last] of cases) {
		strictEqual(domain.lastDayOfMonth(day(value)), last);
	}
});

test("rangeOf gives the days from today to the end of the month", () => {
	ok("rangeOf" in domain);
	const cases: [today: number, last: number][] = [
		[20_819, 20_849],
		[20_820, 20_849],
		[20_849, 20_849],
		[20_850, 20_877],
		[FURTHEST - 1, FURTHEST],
		[FURTHEST, FURTHEST],
	];
	for (const [today, last] of cases) {
		const found = domain.rangeOf({ kind: "month" }, day(today));
		deepStrictEqual(found, { first: today, last });
	}
});

test("rangeOf gives the coming weekend or the Sunday that is left", () => {
	ok("rangeOf" in domain);
	const cases: [today: number, saturday: number, sunday: number][] = [
		[20_819, 20_820, 20_821],
		[20_820, 20_820, 20_821],
		[20_821, 20_821, 20_821],
		[20_822, 20_827, 20_828],
		[0, 2, 3],
		[-3, 2, 3],
		[-4, -4, -4],
		[-5, -5, -4],
		[-FURTHEST, 4 - FURTHEST, 5 - FURTHEST],
		[FURTHEST - 1, FURTHEST, FURTHEST],
		[FURTHEST, FURTHEST, FURTHEST],
	];
	for (const [today, first, last] of cases) {
		const found = domain.rangeOf({ kind: "weekend" }, day(today));
		deepStrictEqual(found, { first, last });
	}
});
