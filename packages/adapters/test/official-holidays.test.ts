import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

const MILLISECONDS_IN_A_DAY = 86_400_000;

function numberOf(day: string): number {
	return Date.parse(day) / MILLISECONDS_IN_A_DAY;
}

function listOf(days: readonly string[]): string {
	const rows = days.map((day) => `${day},花の日`);
	return ["day,name", ...rows, ""].join("\n");
}

function tenDaysOf(year: number): string[] {
	const months = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"];
	return months.map((month) => `${year}-${month}-20`);
}

test("readPublicHolidays reads the holidays of whole years", () => {
	ok("readPublicHolidays" in adapters);
	const leapYear = ["2044-12-31", "2044-02-29", ...tenDaysOf(2044)];
	const periods: [days: string[], first: string, last: string][] = [
		[tenDaysOf(2041), "2041-01-01", "2041-12-31"],
		[[...leapYear, ...tenDaysOf(2045)], "2044-01-01", "2045-12-31"],
	];
	for (const [list, first, last] of periods) {
		const days = list.toSorted().map(numberOf);
		const value = { first: numberOf(first), last: numberOf(last), days };
		const read = adapters.readPublicHolidays(listOf(list));
		deepStrictEqual(read, { ok: true, value });
	}
});

test("readPublicHolidays names the first line without a day", () => {
	ok("readPublicHolidays" in adapters);
	const strange = [
		"",
		"02041-01-20",
		"41-01-20",
		"2041-1-20",
		"2041-001-20",
		"2041-01-2",
		"2041-01-20 ",
		"2041/01/20",
		"２０４１-01-20",
		"2041-00-20",
		"2041-13-20",
		"2041-01-00",
		"2041-02-29",
		"2041-04-31",
	];
	for (const day of strange) {
		const read = adapters.readPublicHolidays(listOf(["2041-01-20", day, ""]));
		const reason = { line: 3, reason: "not-a-day" };
		deepStrictEqual(read, { ok: false, reason });
	}
});
