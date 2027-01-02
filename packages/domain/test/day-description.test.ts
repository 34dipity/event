import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { array, assert, integer, property } from "fast-check";
import * as domain from "../src/index.ts";
import { weekdayOn } from "./days.ts";
import { between, day } from "./schedule-values.ts";

function shown({ weekdays, ranges }: domain.DaysDescription): string {
	const named = weekdays.map(({ weekday, exceptions }) =>
		[weekday, ...exceptions].join(" without "),
	);
	const listed = ranges.map(({ first, last }) => `${first} to ${last}`);
	return [...named, ...listed].join(", ");
}

test("describeDays lists neighboring days as one range and another day alone", () => {
	ok("describeDays" in domain);
	const listed: [number[], string][] = [
		[[], ""],
		[[5], "5 to 5"],
		[[5, 6], "5 to 6"],
		[[5, 7], "5 to 5, 7 to 7"],
		[[1, 2, 3, 5, 7], "1 to 3, 5 to 5, 7 to 7"],
		[[7, 3, 2, 7, 5, 3], "2 to 3, 5 to 5, 7 to 7"],
	];
	for (const [held, expected] of listed) {
		const described = domain.describeDays(held.map(day), between(1, 10));
		strictEqual(shown(described), expected);
	}
});

test("describeDays names weekdays when they make the description shorter", () => {
	ok("describeDays" in domain);
	const held = [25, 4, 18, 12].map(day);
	deepStrictEqual(domain.describeDays(held, between(4, 31)), {
		weekdays: [{ weekday: "monday", exceptions: [11] }],
		ranges: [between(12, 12)],
	});
	const chosen: [number[], [number, number], string][] = [
		[[4, 11, 18, 25], [4, 31], "monday"],
		[[4, 11, 18], [4, 31], "monday without 25"],
		[[4, 11], [4, 31], "4 to 4, 11 to 11"],
		[[4, 11], [4, 24], "4 to 4, 11 to 11"],
		[[4, 11], [4, 17], "monday"],
		[[4], [4, 10], "4 to 4"],
		[[5, 12, 19, 26, 4, 6], [4, 31], "tuesday, 4 to 6"],
		[[10, 11, 17, 18, 24, 25], [5, 31], "monday, sunday without 31"],
		[[9, 10, 16, 17, 23, 24], [4, 24], "saturday, sunday"],
		[[9, 10, 11, 12, 13], [4, 17], "9 to 13"],
	];
	for (const [days, [first, last], expected] of chosen) {
		const described = domain.describeDays(days.map(day), between(first, last));
		strictEqual(shown(described), expected);
	}
});

test("describeDays names each of the seven weekdays", () => {
	ok("describeDays" in domain);
	for (const first of [4, 5, 6, 7, 8, 9, 10]) {
		const held = [first, first + 7].map(day);
		const described = domain.describeDays(held, between(4, 17));
		strictEqual(shown(described), weekdayOn(first));
	}
});

test("describeDays lists a day outside the period as a day alone", () => {
	ok("describeDays" in domain);
	const mondays = [4, 11, 18, 25].map(day);
	const listed: [number, number, string][] = [
		[11, 18, "monday, 4 to 4, 25 to 25"],
		[12, 17, "4 to 4, 11 to 11, 18 to 18, 25 to 25"],
		[18, 11, "4 to 4, 11 to 11, 18 to 18, 25 to 25"],
	];
	for (const [first, last, expected] of listed) {
		const described = domain.describeDays(mondays, between(first, last));
		strictEqual(shown(described), expected);
	}
});

function expanded(
	{ weekdays, ranges }: domain.DaysDescription,
	period: domain.DayRange,
): number[] {
	const days = Array.from({ length: 80 }, (_, index) => index - 20);
	return days.filter((value) => {
		const named = weekdays.find(({ weekday }) => weekday === weekdayOn(value));
		const missed = named?.exceptions.map(Number) ?? [value];
		const isInside = value >= period.first && value <= period.last;
		const isListed = ranges.some(
			({ first, last }) => value >= first && value <= last,
		);
		return isListed || (isInside && !missed.includes(value));
	});
}

test("describeDays keeps the set and ignores order and repeats", async () => {
	ok("describeDays" in domain);
	const held = array(integer({ min: -20, max: 59 }), { maxLength: 60 });
	const edge = integer({ min: -20, max: 59 });
	const check = (values: number[], first: number, last: number): void => {
		const period = between(first, last);
		const described = domain.describeDays(values.map(day), period);
		const ordered = [...new Set(values)].sort((left, right) => left - right);
		deepStrictEqual(expanded(described, period), ordered);
		deepStrictEqual(domain.describeDays(ordered.map(day), period), described);
	};
	await assert(property(held, edge, edge, check));
});
