import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";
import { on, span } from "./event-texts-values.ts";

test("closedDaysText tells no closure from an unstated one", () => {
	ok("closedDaysText" in adapters);
	const dates = ["2027-01-12", "2027-01-18", "2027-01-25", "2027-02-01"];
	const closures: [dates: string[] | undefined, text: string][] = [
		[undefined, "休みの記載なし"],
		[[], "会期中は休みなし"],
		[["2027-01-12"], "1月12日（火）"],
		[[...dates, "2027-02-08"], "月曜日（1月11日を除く）、1月12日（火）"],
	];
	for (const [closed, text] of closures) {
		const closedDays = closed?.map(on);
		const show = span("2027-01-08", "2027-02-14", { closedDays });
		strictEqual(adapters.closedDaysText(show), text);
	}
});

test("cancelledDaysText names the cancelled days and is absent without one", () => {
	ok("cancelledDaysText" in adapters);
	const textFor = (...dates: string[]): string | undefined => {
		const cancelledDays = dates.map(on);
		const show = span("2027-01-08", "2027-02-14", { cancelledDays });
		return adapters.cancelledDaysText(show);
	};
	strictEqual(textFor(), undefined);
	strictEqual(textFor("2027-01-20"), "1月20日（水）");
});
