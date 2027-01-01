import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";
import { on } from "./event-texts-values.ts";

type Dates = [first: string, last: string];

test("periodText states a year that differs from the year before it", () => {
	ok("periodText" in adapters);
	const winter: Dates = ["2026-12-26", "2027-03-28"];
	const periods: [dates: Dates, today: string, text: string][] = [
		[["2027-01-08", "2027-03-28"], "2027-01-02", "1月8日（金）〜3月28日（日）"],
		[winter, "2026-12-31", "12月26日（土）〜2027年3月28日（日）"],
		[winter, "2027-01-01", "2026年12月26日（土）〜2027年3月28日（日）"],
		[
			["2028-01-08", "2028-03-26"],
			"2027-12-31",
			"2028年1月8日（土）〜3月26日（日）",
		],
	];
	for (const [[first, last], today, text] of periods) {
		const period = { firstDay: on(first), lastDay: on(last) };
		strictEqual(adapters.periodText(period, on(today)), text);
	}
});

test("periodTextWithYear always states the year of the first day", () => {
	ok("periodTextWithYear" in adapters);
	const periods: [first: string, last: string, text: string][] = [
		["2027-01-08", "2027-03-28", "2027年1月8日（金）〜3月28日（日）"],
		["2026-12-26", "2027-03-28", "2026年12月26日（土）〜2027年3月28日（日）"],
	];
	for (const [first, last, text] of periods) {
		const period = { firstDay: on(first), lastDay: on(last) };
		strictEqual(adapters.periodTextWithYear(period), text);
	}
});

test("a period of one day reads as that day alone", () => {
	ok("periodText" in adapters && "periodTextWithYear" in adapters);
	const day = on("2027-01-09");
	const period = { firstDay: day, lastDay: day };
	strictEqual(adapters.periodText(period, on("2027-01-02")), "1月9日（土）");
	strictEqual(adapters.periodTextWithYear(period), "2027年1月9日（土）");
});
