import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { at, day, reasonOf, span } from "../schedule-values.ts";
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

function judged(fields: domain.Span): string {
	const reason = reasonOf(domain.spanning(fields));
	strictEqual(reason, reasonFor(fields));
	return reason;
}

test("spanning names the first broken rule of every combination of faults", () => {
	ok("spanning" in domain);
	const parts = [LENGTHS, CLOSURES, HOURS];
	const spans = parts.reduce<domain.Span[]>(
		(all, part) =>
			all.flatMap((each) => part.map((stated) => ({ ...each, ...stated }))),
		[span(10, 13)],
	);
	strictEqual(spans.length, 324);
	deepStrictEqual(countsOf(spans, judged), {
		"last-before-first": 81,
		"single-day": 81,
		"too-long": 81,
		"closed-day-outside-span": 27,
		"closed-day-repeated": 18,
		"boundary-day-closed": 18,
		"end-without-start": 4,
		"end-not-after-start": 6,
		"last-entry-without-start": 2,
		"last-entry-not-after-start": 2,
		"last-entry-after-end": 2,
		accepted: 2,
	});
});
