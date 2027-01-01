import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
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
