import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Period, PeriodChange, Status } from "@event/domain";
import * as adapters from "../src/index.ts";
import { keysOf, on, span } from "./event-texts-values.ts";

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
