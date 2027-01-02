import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { DayNumber } from "@event/domain";
import * as adapters from "../src/index.ts";
import { between, on } from "./event-texts-values.ts";

test("daysText gives one day, two neighbors, and a longer range", () => {
	ok("daysText" in adapters);
	const period = between("2026-12-20", "2027-03-31");
	const sets: [dates: string[], text: string][] = [
		[[], ""],
		[["2027-01-12"], "1月12日（火）"],
		[["2027-01-16", "2027-01-17"], "1月16日（土）・17日（日）"],
		[["2027-01-16", "2027-01-18"], "1月16日（土）、1月18日（月）"],
		[["2026-12-30", "2026-12-31"], "12月30日（水）・31日（木）"],
		[["2026-12-31", "2027-01-01"], "12月31日（木）・1月1日（金）"],
		[["2027-02-28", "2027-03-01"], "2月28日（日）・3月1日（月）"],
		[["2027-02-03", "2027-02-04", "2027-02-05"], "2月3日（水）〜2月5日（金）"],
		[
			["2026-12-31", "2027-01-01", "2027-01-02"],
			"12月31日（木）〜1月2日（土）",
		],
	];
	for (const [dates, text] of sets) {
		strictEqual(adapters.daysText(dates.map(on), period), text);
	}
});

function weekly(first: string, count: number): DayNumber[] {
	const start = Temporal.PlainDate.from(first);
	return Array.from({ length: count }, (_, weeks) =>
		on(start.add({ weeks }).toString()),
	);
}

test("daysText names weekdays and puts their exceptions in brackets", () => {
	ok("daysText" in adapters);
	const period = between("2027-01-08", "2027-02-28");
	const mondays = weekly("2027-01-11", 7);
	const range = ["2027-02-03", "2027-02-04", "2027-02-05"].map(on);
	const sets: [days: DayNumber[], text: string][] = [
		[mondays, "月曜日"],
		[weekly("2027-01-18", 6), "月曜日（1月11日を除く）"],
		[weekly("2027-01-18", 5), "月曜日（1月11日、2月22日を除く）"],
		[
			[on("2027-01-12"), ...weekly("2027-01-18", 6)],
			"月曜日（1月11日を除く）、1月12日（火）",
		],
		[
			[...mondays, ...weekly("2027-01-12", 6)],
			"月曜日、火曜日（2月23日を除く）",
		],
		[[...mondays, ...range], "月曜日、2月3日（水）〜2月5日（金）"],
	];
	for (const [days, text] of sets) {
		strictEqual(adapters.daysText(days, period), text);
	}
});

test("daysText states years once a period can repeat a date", () => {
	ok("daysText" in adapters);
	const sets: [days: DayNumber[], in365Days: string, in366Days: string][] = [
		[[on("2027-01-12")], "1月12日（火）", "2027年1月12日（火）"],
		[
			["2027-01-16", "2027-01-17"].map(on),
			"1月16日（土）・17日（日）",
			"2027年1月16日（土）・17日（日）",
		],
		[
			["2027-12-31", "2028-01-01"].map(on),
			"12月31日（金）・1月1日（土）",
			"2027年12月31日（金）・2028年1月1日（土）",
		],
		[
			["2027-02-03", "2027-02-04", "2027-02-05"].map(on),
			"2月3日（水）〜2月5日（金）",
			"2027年2月3日（水）〜2月5日（金）",
		],
		[
			["2027-12-30", "2027-12-31", "2028-01-01"].map(on),
			"12月30日（木）〜1月1日（土）",
			"2027年12月30日（木）〜2028年1月1日（土）",
		],
		[
			weekly("2027-01-18", 51),
			"月曜日（1月11日を除く）",
			"月曜日（2027年1月11日を除く）",
		],
	];
	for (const [days, in365Days, in366Days] of sets) {
		const shorter = between("2027-01-09", "2028-01-08");
		strictEqual(adapters.daysText(days, shorter), in365Days);
		const longer = between("2027-01-09", "2028-01-09");
		strictEqual(adapters.daysText(days, longer), in366Days);
	}
});

test("daysTextWithoutWeekdays leaves out the weekday of each date", () => {
	ok("daysTextWithoutWeekdays" in adapters);
	const period = between("2026-12-20", "2027-03-31");
	const sets: [days: DayNumber[], text: string][] = [
		[[on("2027-01-12")], "1月12日"],
		[["2026-12-30", "2026-12-31"].map(on), "12月30日・31日"],
		[["2026-12-31", "2027-01-01"].map(on), "12月31日・1月1日"],
		[["2026-12-31", "2027-01-01", "2027-01-02"].map(on), "12月31日〜1月2日"],
		[weekly("2026-12-28", 14), "月曜日（12月21日を除く）"],
	];
	for (const [days, text] of sets) {
		strictEqual(adapters.daysTextWithoutWeekdays(days, period), text);
	}
});
