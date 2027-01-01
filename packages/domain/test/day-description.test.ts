import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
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
