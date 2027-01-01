import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { day, period, STATUSES, span, spanned } from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";
import { judged } from "./span-comparison.ts";
import { endedOn, opensIn } from "./span-model.ts";

type Kind = "open" | "closed" | "cancelled";

function spanOf(kinds: readonly Kind[]): domain.Span {
	const on = (...wanted: Kind[]): number[] =>
		kinds
			.flatMap((kind, index) => (wanted.includes(kind) ? [10 + index] : []))
			.reverse();
	return {
		...span(10, 9 + kinds.length, on("closed")),
		cancelledDays: on("cancelled").map(day),
		previous: [period(5)],
	};
}

function everySpan(
	kinds: readonly Kind[],
	lengths: readonly number[],
): domain.Span[] {
	const stated = lengths
		.flatMap((length) => arrangements(kinds, length))
		.map(spanOf);
	const open = stated.filter((each) => each.closedDays?.length === 0);
	return [
		...stated,
		...open.map((each) => ({ ...each, closedDays: undefined })),
	];
}

const PLAIN = everySpan(
	["open", "closed", "cancelled"],
	[1, 2, 3, 4, 5, 6, 7, 8, 9],
);

test("meets agrees with a list of days on every range around a span", () => {
	ok("meets" in domain);
	const around = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(day);
	const ranges = around.flatMap((first) =>
		around.map((last) => ({ first, last })),
	);
	const spans = PLAIN.filter((each) => domain.spanning(each).ok);
	strictEqual(spans.length * ranges.length, 1_679_117);
	for (const each of spans) {
		const made = spanned(each);
		for (const range of ranges) {
			strictEqual(domain.meets(made, range), opensIn(each, range));
		}
	}
});

test("hasEnded agrees with a list of days on every day around a span", () => {
	ok("hasEnded" in domain);
	const todays = Array.from({ length: 110 }, (_, index) => day(8 + index));
	const lasts = [11, 12, 13, 14, 15, 16, 17, 18, 97, 98, 99, 100, 101];
	const spans = lasts.flatMap((last) =>
		STATUSES.map((status) => {
			return { ...span(10, last), previous: [period(5)], status };
		}),
	);
	strictEqual(spans.length * todays.length, 7_150);
	for (const each of spans) {
		const made = spanned(each);
		for (const today of todays) {
			strictEqual(domain.hasEnded(made, today), endedOn(each, today));
		}
	}
});

test("a span of up to nine days agrees with a list of its days", () => {
	ok("calendarEntries" in domain);
	strictEqual(PLAIN.length, 30_545);
	const spans = STATUSES.flatMap((status) =>
		PLAIN.map((each) => ({ ...each, status })),
	);
	deepStrictEqual(countsOf(spans, judged), {
		"single-day": 25,
		"boundary-day-closed": 82_000,
		"every-open-day-cancelled": 1_315,
		accepted: 69_385,
	});
});
