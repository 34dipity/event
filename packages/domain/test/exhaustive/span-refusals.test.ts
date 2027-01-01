import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { at, day, hours, period, span } from "../schedule-values.ts";
import { countsOf } from "./enumeration.ts";
import { judged } from "./span-comparison.ts";

type Part = readonly Partial<domain.Span>[];

function periodFaults(): Part[] {
	const lengths = [9, 10, 13, 3_670].map((last) => ({ lastDay: day(last) }));
	const closures: Part = [
		{ closedDays: undefined },
		...[[11], [14], [9], [11, 11], [10], [13], [14, 14], [10, 10]].map(
			(days) => ({ closedDays: days.map(day) }),
		),
	];
	const usualHours: Part = [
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
	return [lengths, closures, usualHours];
}

function listFaults(): Part[] {
	const special = [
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
	const cancelled = [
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
	const earlier = [
		[],
		[period(8, 11)],
		[period(10, 12)],
		[period(), period(15, 14), period(10, 13)],
		[period(15, 14), period(10, 13), period(10, 13)],
		[period(10, 13), period(10, 13)],
		[period(10, 13)],
		[period(undefined, 12)],
	].map((previous) => ({ previous }));
	return [special, cancelled, earlier];
}

const STATUSES: Part = [{ status: "scheduled" }, { status: "rescheduled" }];

test("spanning names the first broken rule of every combination of faults", () => {
	ok("spanning" in domain);
	const parts = [...periodFaults(), ...listFaults(), STATUSES];
	const spans = parts.reduce<domain.Span[]>(
		(all, part) =>
			all.flatMap((each) => part.map((stated) => ({ ...each, ...stated }))),
		[span(10, 13)],
	);
	strictEqual(spans.length, 627_264);
	deepStrictEqual(countsOf(spans, judged), {
		"last-before-first": 156_816,
		"single-day": 156_816,
		"too-long": 156_816,
		"closed-day-outside-span": 52_272,
		"closed-day-repeated": 34_848,
		"boundary-day-closed": 34_848,
		"end-without-start": 7_744,
		"end-not-after-start": 11_616,
		"last-entry-without-start": 3_872,
		"last-entry-not-after-start": 3_872,
		"last-entry-after-end": 3_872,
		"special-day-outside-span": 1_408,
		"special-day-closed": 352,
		"special-day-repeated": 880,
		"start-repeated": 352,
		"cancelled-day-outside-span": 240,
		"cancelled-day-closed": 96,
		"cancelled-day-repeated": 208,
		"every-open-day-cancelled": 80,
		"previous-unstated": 32,
		"previous-reversed": 32,
		"previous-repeated": 32,
		"previous-unchanged": 32,
		"rescheduled-without-move": 48,
		"scheduled-after-move": 16,
		accepted: 64,
	});
});
