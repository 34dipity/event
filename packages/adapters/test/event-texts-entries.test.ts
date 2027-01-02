import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
	dailyEntries,
	dayNumber,
	eventId,
	type Schedule,
	type Scheduled,
	type Spanned,
} from "@event/domain";
import * as adapters from "../src/index.ts";
import {
	at,
	between,
	dated,
	hours,
	known,
	occurrence,
	on,
	span,
} from "./event-texts-values.ts";

function eventWith(schedule: Schedule): Scheduled {
	return { id: known(eventId("000000000001")), schedule };
}

function textsOf(schedule: Schedule): string[] {
	const year = between("2027-01-01", "2027-12-31");
	const entries = dailyEntries([eventWith(schedule)], year);
	return entries.map((each) => adapters.dayEntryText(each));
}

test("dayEntryText gives an entry its times without the last entry", () => {
	ok("dayEntryText" in adapters);
	const concerts = dated(
		occurrence("2027-01-16", hours(at(0), at(5))),
		occurrence("2027-01-17", hours(at(19), at(21), at(20))),
		occurrence("2027-01-18", hours(at(19))),
		occurrence("2027-01-19"),
	);
	const texts = ["0:00〜5:00", "19:00〜21:00", "19:00〜", "時刻の記載なし"];
	deepStrictEqual(textsOf(concerts), texts);
	const lastEntry = at(17, 30);
	const weekend = span("2027-01-23", "2027-01-24", { lastEntry });
	deepStrictEqual(textsOf(weekend), ["10:00〜18:00", "10:00〜18:00"]);
});

test("dayEntryText gives a run its last day", () => {
	ok("dayEntryText" in adapters);
	const spring = span("2027-01-22", "2027-03-28");
	deepStrictEqual(textsOf(spring), ["〜3月28日（日）"]);
	const winter = span("2027-12-24", "2028-01-10");
	deepStrictEqual(textsOf(winter), ["〜2028年1月10日（月）"]);
});

test("runEntryText gives a period before the opening and then the last day", () => {
	ok("runEntryText" in adapters);
	const spring = span("2027-01-22", "2027-03-28");
	const winter = span("2027-12-24", "2028-01-10");
	const rows: [run: Spanned, today: string, text: string][] = [
		[spring, "2026-12-31", "2027年1月22日〜3月28日"],
		[spring, "2027-01-21", "1月22日〜3月28日"],
		[spring, "2027-01-22", "3月28日（日）まで"],
		[spring, "2027-03-28", "3月28日（日）まで"],
		[winter, "2027-12-23", "12月24日〜2028年1月10日"],
		[winter, "2027-12-31", "2028年1月10日（月）まで"],
		[winter, "2028-01-01", "1月10日（月）まで"],
	];
	for (const [run, date, text] of rows) {
		const today = on(date);
		const { firstDay, lastDay, status } = run;
		const nextDay = known(dayNumber(Math.max(firstDay, today)));
		const event = eventWith(run);
		const entry = { firstDay, lastDay, nextDay, status, event };
		strictEqual(adapters.runEntryText(entry, today), text);
	}
});
