import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { dayNumber } from "@event/domain";
import * as adapters from "../src/index.ts";
import { known, on } from "./event-texts-values.ts";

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
		const parts = adapters.dayParts(on(date), on("2027-01-02"));
		deepStrictEqual(parts, { month, day, weekday });
	}
});

test("dayParts puts a year before the month when the reader has another one", () => {
	ok("dayParts" in adapters);
	const months: [date: string, seen: string, month: string][] = [
		["2028-01-09", "2027-01-02", "2028年1月"],
		["2028-01-01", "2027-12-31", "2028年1月"],
		["2027-12-31", "2028-01-01", "2027年12月"],
		["2027-12-31", "2027-01-01", "12月"],
		["2027-01-01", "2027-12-31", "1月"],
	];
	for (const [date, seen, month] of months) {
		strictEqual(adapters.dayParts(on(date), on(seen)).month, month);
	}
});

test("dayText joins the parts of a day without a space", () => {
	ok("dayText" in adapters);
	const today = on("2027-01-02");
	strictEqual(adapters.dayText(on("2027-01-09"), today), "1月9日（土）");
	strictEqual(adapters.dayText(on("2028-01-09"), today), "2028年1月9日（日）");
});

test("dayText writes each day of 400 years in the form of Intl", () => {
	ok("dayText" in adapters);
	const shape = {
		month: "long",
		day: "numeric",
		weekday: "short",
		timeZone: "Asia/Tokyo",
	} as const;
	const inOneYear = new Intl.DateTimeFormat("ja-JP", shape);
	const acrossYears = new Intl.DateTimeFormat("ja-JP", {
		...shape,
		year: "numeric",
	});
	const shown = (format: Intl.DateTimeFormat, value: number): string =>
		format
			.format(new Date(value * 86_400_000))
			.replace("(", "（")
			.replace(")", "）");
	const days = Array.from({ length: 146_097 }, (_, index) => index - 73_000);
	for (const value of days) {
		const day = known(dayNumber(value));
		const nextYear = known(dayNumber(value + 366));
		strictEqual(adapters.dayText(day, day), shown(inOneYear, value));
		strictEqual(adapters.dayText(day, nextYear), shown(acrossYears, value));
	}
});
