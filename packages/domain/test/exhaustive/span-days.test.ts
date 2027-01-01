import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	at,
	day,
	earlierEntriesFor,
	hours,
	period,
	STATUSES,
	span,
	spanned,
} from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";
import { judged } from "./span-comparison.ts";
import { endedOn, opensIn } from "./span-model.ts";

type Kind =
	"open" | "closed" | "cancelled" | "early" | "late" | "untimed" | "late-off";

function spanOf(kinds: readonly Kind[]): domain.Span {
	const on = (...wanted: Kind[]): number[] =>
		kinds
			.flatMap((kind, index) => (wanted.includes(kind) ? [10 + index] : []))
			.reverse();
	return {
		...span(10, 9 + kinds.length, on("closed")),
		cancelledDays: on("cancelled", "late-off").map(day),
		specialHours: [
			...on("late", "late-off").map((each) => hours(each, 24)),
			...on("untimed").map((each) => hours(each)),
			...on("early").map((each) => hours(each, 0)),
		],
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

function plainSpans(): domain.Span[] {
	return everySpan(
		["open", "closed", "cancelled"],
		[1, 2, 3, 4, 5, 6, 7, 8, 9],
	);
}

test("meets agrees with a list of days on every range around a span", () => {
	ok("meets" in domain);
	const around = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(day);
	const ranges = around.flatMap((first) =>
		around.map((last) => ({ first, last })),
	);
	const spans = plainSpans().filter((each) => domain.spanning(each).ok);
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
	const todays = Array.from({ length: 185 }, (_, index) => day(8 + index));
	const lasts = [11, 12, 13, 14, 15, 16, 17, 18, 97, 98, 99, 100, 101];
	const spans = lasts.flatMap((last) =>
		STATUSES.map((status) => {
			const previous = earlierEntriesFor(status, period(5));
			return { ...span(10, last), previous, status };
		}),
	);
	strictEqual(spans.length * todays.length, 12_025);
	for (const each of spans) {
		const made = spanned(each);
		for (const today of todays) {
			strictEqual(domain.hasEnded(made, today), endedOn(each, today));
		}
	}
});

test("a span of up to nine days agrees with a list of its days", () => {
	ok("calendarEntries" in domain);
	const plain = plainSpans();
	strictEqual(plain.length, 30_545);
	const spans = STATUSES.flatMap((status) => {
		const previous = earlierEntriesFor(status, period(5));
		return plain.map((each) => ({ ...each, previous, status }));
	});
	deepStrictEqual(countsOf(spans, judged), {
		"single-day": 25,
		"boundary-day-closed": 82_000,
		"every-open-day-cancelled": 1_315,
		accepted: 69_385,
	});
});

test("a span whose days have their own hours agrees with a list of its days", () => {
	ok("openDays" in domain);
	const plain: Kind[] = ["open", "closed", "cancelled"];
	const kinds: Kind[] = [...plain, "early", "late", "untimed", "late-off"];
	const spans = everySpan(kinds, [2, 3, 4, 5]).flatMap((each) =>
		[undefined, at(0), at(10), at(24)].map((start) => {
			return { ...each, start, end: undefined };
		}),
	);
	strictEqual(spans.length, 115_696);
	deepStrictEqual(countsOf(spans, judged), {
		"boundary-day-closed": 20_800,
		"start-repeated": 28_600,
		"every-open-day-cancelled": 765,
		accepted: 65_531,
	});
});
