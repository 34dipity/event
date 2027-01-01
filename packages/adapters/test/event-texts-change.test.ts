import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Moment, Period, PeriodChange, Status } from "@event/domain";
import * as adapters from "../src/index.ts";
import { at, keysOf, occurrence, on, span } from "./event-texts-values.ts";

function period(first?: string, last?: string): Period {
	return {
		firstDay: first === undefined ? undefined : on(first),
		lastDay: last === undefined ? undefined : on(last),
	};
}

test("changeText names the change of the period of a scheduled span", () => {
	ok("changeText" in adapters);
	const texts: Record<PeriodChange, [earlier: Period, text: string]> = {
		extended: [period(undefined, "2027-01-19"), "会期が延長されました。"],
		shortened: [period(undefined, "2027-02-28"), "会期が短縮されました。"],
	};
	for (const change of keysOf(texts)) {
		const [earlier, text] = texts[change];
		const show = span("2027-01-08", "2027-01-31", { previous: [earlier] });
		strictEqual(adapters.changeText(show), text);
	}
	const kept = span("2027-01-08", "2027-01-31");
	strictEqual(adapters.changeText(kept), undefined);
});

test("changeText names another status before a change of the period", () => {
	ok("changeText" in adapters);
	const texts: Record<Exclude<Status, "scheduled">, string> = {
		cancelled: "中止",
		postponed: "延期",
		rescheduled: "日程が変更されました。",
		movedOnline: "オンラインに変更",
	};
	const moved = period("2027-01-02", "2027-01-25");
	const extended = period(undefined, "2027-01-25");
	for (const status of keysOf(texts)) {
		const parts = { status, previous: [moved, extended] };
		const show = span("2027-01-08", "2027-01-31", parts);
		strictEqual(adapters.changeText(show), texts[status]);
	}
});

test("earlierPeriodTexts gives each earlier period with what it states", () => {
	ok("earlierPeriodTexts" in adapters);
	const earlier: [Period, string][] = [
		[period("2027-01-09", "2027-01-09"), "変更前: 1月9日（土）"],
		[
			period("2026-12-26", "2027-01-19"),
			"変更前: 2026年12月26日（土）〜2027年1月19日（火）",
		],
		[period("2027-01-10"), "変更前: 1月10日（日）から"],
		[period("2027-01-08"), "変更前: 1月8日（金）から"],
		[period("2027-01-08", "2027-01-08"), "変更前: 1月8日（金）まで"],
		[period("2027-01-08", "2027-01-19"), "変更前: 1月19日（火）まで"],
		[period(undefined, "2027-02-28"), "変更前: 2月28日（日）まで"],
	];
	const previous = earlier.map(([each]) => each);
	const parts = { status: "rescheduled", previous } as const;
	const show = span("2027-01-08", "2027-01-31", parts);
	deepStrictEqual(
		adapters.earlierPeriodTexts(show, on("2027-01-02")),
		earlier.map(([, text]) => text),
	);
});

test("earlierPeriodTexts gives both days of a period that moved", () => {
	ok("earlierPeriodTexts" in adapters);
	const previous = [period("2027-01-08", "2027-03-28")];
	const parts = { status: "rescheduled", previous } as const;
	const spring = span("2027-01-15", "2027-04-04", parts);
	deepStrictEqual(adapters.earlierPeriodTexts(spring, on("2027-01-02")), [
		"変更前: 1月8日（金）〜3月28日（日）",
	]);
});

test("earlierMomentTexts gives each earlier day with the start that it had", () => {
	ok("earlierMomentTexts" in adapters);
	const previous: Moment[] = [
		{ day: on("2026-12-19"), start: undefined },
		{ day: on("2027-01-16"), start: at(19) },
	];
	const parts = { status: "rescheduled", start: at(19), previous } as const;
	const concert = occurrence("2027-01-23", parts);
	deepStrictEqual(adapters.earlierMomentTexts(concert, on("2027-01-02")), [
		"変更前: 2026年12月19日（土）",
		"変更前: 1月16日（土）19:00",
	]);
});
