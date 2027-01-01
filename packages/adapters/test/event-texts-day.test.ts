import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { type DayNumber, dayOf } from "@event/domain";
import * as adapters from "../src/index.ts";

function on(date: string): DayNumber {
	const { year, month, day } = Temporal.PlainDate.from(date);
	const found = dayOf({ year, month, day });
	ok(found !== undefined);
	return found;
}

test("dayParts gives a heading the month, the day, and the weekday", () => {
	ok("dayParts" in adapters);
	const headings: [date: string, parts: string[]][] = [
		["2027-01-04", ["1月", "4", "日（月）"]],
		["2027-01-05", ["1月", "5", "日（火）"]],
		["2027-01-06", ["1月", "6", "日（水）"]],
		["2027-01-07", ["1月", "7", "日（木）"]],
		["2027-01-08", ["1月", "8", "日（金）"]],
		["2027-01-09", ["1月", "9", "日（土）"]],
		["2027-01-10", ["1月", "10", "日（日）"]],
		["2027-12-31", ["12月", "31", "日（金）"]],
	];
	for (const [date, [month, day, weekday]] of headings) {
		deepStrictEqual(adapters.dayParts(on(date)), { month, day, weekday });
	}
});
