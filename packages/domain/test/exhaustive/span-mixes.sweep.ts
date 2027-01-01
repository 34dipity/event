import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	at,
	day,
	hours,
	period,
	STATUSES,
	span,
	spanned,
} from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";
import { hasPassed } from "./last-minute.ts";
import { judged } from "./span-comparison.ts";
import { openDaysOf } from "./span-model.ts";

const KINDS = ["open", "closed", "cancelled", "late"];

function earlierPeriods(last: number): domain.Period[][] {
	return [
		[],
		[period(5), period(10, last + 1)],
		[period(undefined, last + 1)],
		[period(5, 8)],
		[period(10, last + 2)],
		[period()],
	];
}

function mixesOf(kinds: readonly string[]): domain.Span[] {
	const on = (wanted: string): number[] =>
		kinds.flatMap((kind, index) => (kind === wanted ? [10 + index] : []));
	const last = 9 + kinds.length;
	const plain = {
		...span(10, last, on("closed")),
		start: at(0),
		end: undefined,
		cancelledDays: on("cancelled").map(day),
		specialHours: on("late").map((each) => hours(each, 24)),
	};
	return STATUSES.flatMap((status) =>
		earlierPeriods(last).map((previous) => ({ ...plain, status, previous })),
	);
}

function compared(each: domain.Span): string {
	const reason = judged(each);
	if (reason === "accepted") {
		const made = spanned(each);
		const open = openDaysOf(each);
		const around = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(day);
		deepStrictEqual(
			around.filter((on) => domain.meets(made, { first: on, last: on })),
			open.map((one) => one.day),
		);
		const { lastDay } = each;
		const near = [0, 1, 2, 89, 90, 91].map((more) => day(lastDay + more));
		deepStrictEqual(
			near.filter((today) => domain.hasEnded(made, today)),
			near.filter((today) => hasPassed(open, each.status, today)),
		);
	}
	return reason;
}

test("a span agrees with a list of its days for every mix of its parts", () => {
	ok("spanning" in domain);
	const reasons = [1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((length) =>
		arrangements(KINDS, length).flatMap((kinds) =>
			mixesOf(kinds).map(compared),
		),
	);
	strictEqual(reasons.length, 10_485_720);
	deepStrictEqual(countsOf(reasons, String), {
		"single-day": 120,
		"boundary-day-closed": 4_587_450,
		"start-repeated": 4_284_000,
		"every-open-day-cancelled": 7_650,
		"previous-unstated": 267_750,
		"rescheduled-without-move": 160_650,
		"scheduled-after-move": 107_100,
		accepted: 1_071_000,
	});
});
