import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { at, day, hours, reasonOf, span } from "../schedule-values.ts";
import { countsOf } from "./enumeration.ts";
import { reasonFor } from "./span-rules.ts";

type Part = readonly Partial<domain.Span>[];

const LENGTHS: Part = [9, 10, 13, 3_670].map((last) => ({
	lastDay: day(last),
}));
const CLOSURES: Part = [
	{ closedDays: undefined },
	...[[11], [14], [9], [11, 11], [10], [13], [14, 14], [10, 10]].map(
		(days) => ({ closedDays: days.map(day) }),
	),
];
const HOURS: Part = [
	{},
	{ start: undefined },
	{ end: at(10) },
	{ start: undefined, end: undefined, lastEntry: at(10) },
	{ lastEntry: at(10) },
	{ lastEntry: at(19) },
	{ start: undefined, lastEntry: at(12) },
	{ end: at(9), lastEntry: at(8) },
	{ end: at(9), lastEntry: at(17) },
];
const SPECIAL: Part = [
	[],
	[hours(12, 9)],
	[hours(14, 9)],
	[hours(9, 9)],
	[hours(11, 9)],
	[hours(12, 9), hours(12, 11)],
	[hours(12, 34)],
	[hours(14, 9), hours(14, 9)],
	[hours(12, 34), hours(12, 34)],
	[hours(11, 9), hours(14, 9)],
	[hours(11, 9), hours(11, 9)],
].map((specialHours) => ({ specialHours }));
const CANCELLED: Part = [
	[],
	[12],
	[14],
	[9],
	[11],
	[12, 12],
	[10, 11, 12, 13],
	[13, 12, 10],
	[11, 11],
	[11, 14],
	[10, 12, 13, 13],
].map((days) => ({ cancelledDays: days.map(day) }));

function judged(fields: domain.Span): string {
	const reason = reasonOf(domain.spanning(fields));
	strictEqual(reason, reasonFor(fields));
	return reason;
}

test("spanning names the first broken rule of every combination of faults", () => {
	ok("spanning" in domain);
	const parts = [LENGTHS, CLOSURES, HOURS, SPECIAL, CANCELLED];
	const spans = parts.reduce<domain.Span[]>(
		(all, part) =>
			all.flatMap((each) => part.map((stated) => ({ ...each, ...stated }))),
		[span(10, 13)],
	);
	strictEqual(spans.length, 39_204);
	deepStrictEqual(countsOf(spans, judged), {
		"last-before-first": 9_801,
		"single-day": 9_801,
		"too-long": 9_801,
		"closed-day-outside-span": 3_267,
		"closed-day-repeated": 2_178,
		"boundary-day-closed": 2_178,
		"end-without-start": 484,
		"end-not-after-start": 726,
		"last-entry-without-start": 242,
		"last-entry-not-after-start": 242,
		"last-entry-after-end": 242,
		"special-day-outside-span": 88,
		"special-day-closed": 22,
		"special-day-repeated": 55,
		"start-repeated": 22,
		"cancelled-day-outside-span": 15,
		"cancelled-day-closed": 6,
		"cancelled-day-repeated": 13,
		"every-open-day-cancelled": 5,
		accepted: 16,
	});
});
