import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../../src/index.ts";
import { everyList, refused } from "./official-lists.ts";

const DAYS = [
	"2041-01-01",
	"2041-12-31",
	"2042-01-01",
	"2042-12-31",
	"2043-01-01",
	"2043-12-31",
];

function textOf(days: readonly string[]): string {
	return ["day,name", ...days.map((day) => `${day},花の日`), ""].join("\n");
}

function judged(days: readonly string[]): object {
	const years = days.map((day) => day.slice(0, 4));
	const [first = "", last = ""] = [years.at(0), years.at(-1)];
	if (last < first) {
		return refused(0, "last-before-first");
	}
	const outside = years.findIndex((year) => year < first || year > last);
	if (outside >= 0) {
		return refused(outside, "holiday-outside-period");
	}
	const repeated = days.findIndex((day, index) => days.indexOf(day) < index);
	return repeated >= 0
		? refused(repeated, "holiday-repeated")
		: refused(years.lastIndexOf(first), "year-incomplete");
}

test("readPublicHolidays agrees with a model on every short list", () => {
	ok("readPublicHolidays" in adapters);
	const verdicts = new Set<string>();
	for (const days of everyList(DAYS, 4)) {
		const read = adapters.readPublicHolidays(textOf(days));
		deepStrictEqual(read, judged(days));
		verdicts.add(read.ok ? "accepted" : read.reason.reason);
	}
	deepStrictEqual([...verdicts].toSorted(), [
		"holiday-outside-period",
		"holiday-repeated",
		"last-before-first",
		"year-incomplete",
	]);
});

function daysOf(counts: readonly number[]): string[] {
	return counts.flatMap((length, index) =>
		Array.from({ length }, (_, day) => `${2041 + index}-05-${10 + day}`),
	);
}

test("readPublicHolidays finds the first incomplete year of a period", () => {
	ok("readPublicHolidays" in adapters);
	const periods = everyList([0, 1, 9, 10, 11], 3).filter(
		(counts) => counts.at(0) !== 0 && counts.at(-1) !== 0,
	);
	equal(periods.length, 100);
	for (const counts of periods) {
		const read = adapters.readPublicHolidays(textOf(daysOf(counts)));
		const short = counts.findIndex((count) => count < 10);
		const end = daysOf(counts.slice(0, short + 1)).length;
		const expected =
			short < 0 ? undefined : refused(end - 1, "year-incomplete");
		deepStrictEqual(read.ok ? undefined : read, expected);
	}
});
