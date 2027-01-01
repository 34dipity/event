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
