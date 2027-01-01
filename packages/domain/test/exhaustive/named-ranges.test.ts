import { fail, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { day } from "../schedule-values.ts";

const DAYS_IN_400_YEARS = 146_097;

type NamedRange = readonly [
	kind: Exclude<domain.RequestedDays["kind"], "days">,
	first: number,
	last: number | undefined,
];

function expected(value: number, date: Temporal.PlainDate): NamedRange[] {
	const sunday = value + 7 - date.dayOfWeek;
	return [
		["upcoming", value, undefined],
		["today", value, value],
		["tomorrow", value + 1, value + 1],
		["weekend", Math.max(value, sunday - 1), sunday],
		["month", value, value + date.daysInMonth - date.day],
	];
}

test("rangeOf agrees with Temporal.PlainDate on every day of 400 years", () => {
	ok("rangeOf" in domain);
	const epoch = Temporal.PlainDate.from("1970-01-01");
	const ranges = Array.from({ length: DAYS_IN_400_YEARS }, (_, index) => {
		const today = day(index - 73_048);
		return { today, named: expected(today, epoch.add({ days: today })) };
	});
	let compared = 0;
	for (const { today, named } of ranges) {
		for (const [kind, first, last] of named) {
			const found = domain.rangeOf({ kind }, today);
			if (found.first !== first || found.last !== last) {
				fail(`${kind} on day ${today} is ${found.first} to ${found.last}`);
			}
			compared += 1;
		}
	}
	strictEqual(compared, 5 * DAYS_IN_400_YEARS);
});
