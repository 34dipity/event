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
		"2041-01-020",
		"2041-01-20 ",
		"2041/01/20",
		"２０４１-01-20",
		"2e03-01-20",
		"2041-+1-20",
		"2041-01-+2",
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

test("readPublicHolidays refuses a list of another form", () => {
	ok("readPublicHolidays" in adapters);
	const broken: [text: string, line: number, reason: string][] = [
		["code,name\n2041-01-20,花の日\n", 1, "wrong-header"],
		["day,name\n", 1, "no-entry"],
		["day,name\n2041-01-20,花の日", 2, "line-feed-missing"],
		['day,name\n2041-01-20,"花の日"\n', 2, "quotation-mark"],
		["day,name\n2041-01-20\n", 2, "not-two-fields"],
		["day,name\n2041-01-20,\n", 2, "name-empty"],
	];
	for (const [text, line, reason] of broken) {
		const read = adapters.readPublicHolidays(text);
		deepStrictEqual(read, { ok: false, reason: { line, reason } });
	}
});

test("readPublicHolidays names the first line that its period refuses", () => {
	ok("readPublicHolidays" in adapters);
	const [early, first, middle] = ["2040-12-31", "2041-01-20", "2041-12-31"];
	const [last, late] = ["2042-01-20", "2043-01-01"];
	const refused: [days: string[], line: number, reason: string][] = [
		[[last, middle], 2, "last-before-first"],
		[[last, last, late, middle], 2, "last-before-first"],
		[[first, early, late, last], 3, "holiday-outside-period"],
		[[first, first, last, late, last], 5, "holiday-outside-period"],
		[[first, last, middle, last, last], 5, "holiday-repeated"],
		[[first, first, last, last], 3, "holiday-repeated"],
	];
	for (const [days, line, reason] of refused) {
		const read = adapters.readPublicHolidays(listOf(days));
		deepStrictEqual(read, { ok: false, reason: { line, reason } });
	}
});

test("readPublicHolidays refuses a year with fewer than ten holidays", () => {
	ok("readPublicHolidays" in adapters);
	const ten = tenDaysOf(2041);
	const nineOfTheNextYear = tenDaysOf(2042).slice(1);
	const mixed = [...tenDaysOf(2043), ...nineOfTheNextYear, "2043-12-31"];
	const incomplete: [days: string[], line: number][] = [
		[["2041-01-20"], 2],
		[["2041-01-20", "2042-01-20"], 2],
		[ten.slice(1), 10],
		[["2041-01-20", ...tenDaysOf(2042)], 2],
		[[...ten.slice(1), ...tenDaysOf(2042)], 10],
		[[...ten, ...nineOfTheNextYear], 20],
		[[...ten, ...tenDaysOf(2043)], 11],
		[[...ten, ...tenDaysOf(2044)], 11],
		[[...ten, ...mixed], 30],
	];
	for (const [days, line] of incomplete) {
		const read = adapters.readPublicHolidays(listOf(days));
		const reason = { line, reason: "year-incomplete" };
		deepStrictEqual(read, { ok: false, reason });
	}
});
