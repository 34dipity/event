import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { type DayHours, dayHours, type Hours } from "@event/domain";
import * as adapters from "../src/index.ts";
import { accepted, at, hours, on, span } from "./event-texts-values.ts";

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

function ownHours(date: string, own: Hours): DayHours {
	return accepted(dayHours({ day: on(date), ...own }));
}

test("specialHoursTexts states what differs from the usual hours", () => {
	ok("specialHoursTexts" in adapters);
	const usual = hours(at(10), at(18), at(17, 30));
	const differences: [own: Hours, text: string][] = [
		[hours(at(10), at(20)), "2月11日（木）は20:00まで"],
		[
			hours(at(10), at(20), at(19, 30)),
			"2月11日（木）は20:00まで（最終入場 19:30）",
		],
		[
			hours(at(10), at(18), at(17)),
			"2月11日（木）は18:00まで（最終入場 17:00）",
		],
		[hours(at(9), at(18)), "2月11日（木）は9:00〜18:00"],
		[
			hours(at(13), at(20), at(19)),
			"2月11日（木）は13:00〜20:00（最終入場 19:00）",
		],
		[hours(at(10)), "2月11日（木）は10:00〜"],
		[hours(), "2月11日（木）は時刻の記載なし"],
	];
	for (const [own, text] of differences) {
		const specialHours = [ownHours("2027-02-11", own)];
		const parts = { ...usual, specialHours };
		const show = span("2027-01-08", "2027-02-14", parts);
		deepStrictEqual(adapters.specialHoursTexts(show), [text]);
	}
});

test("specialHoursTexts joins the days with the same hours", () => {
	ok("specialHoursTexts" in adapters);
	const late = hours(at(10), at(20));
	const fridays = ["2027-01-15", "2027-01-22", "2027-01-29", "2027-02-05"];
	const show = span("2027-01-09", "2027-02-11", {
		specialHours: [
			ownHours("2027-02-11", hours(at(10), at(17))),
			ownHours("2027-01-09", late),
			...fridays.map((date) => ownHours(date, late)),
		],
	});
	deepStrictEqual(adapters.specialHoursTexts(show), [
		"金曜日、1月9日（土）は20:00まで",
		"2月11日（木）は17:00まで",
	]);
	const plain = span("2027-01-09", "2027-02-11");
	deepStrictEqual(adapters.specialHoursTexts(plain), []);
});
