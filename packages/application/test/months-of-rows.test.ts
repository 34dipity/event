import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { EventRecord, Schedule } from "@event/domain";
import { sampleEvents } from "@event/samples";
import * as application from "../src/index.ts";
import { contentOf, eventOf, nameOf } from "./editions.ts";
import { at, dateOf, everyDay, lasting, listed, once } from "./schedules.ts";

function monthsOf(records: readonly EventRecord[]): string[] {
	return contentOf(records).months.map(({ first, rows }) =>
		[dateOf(first), ...rows.map(nameOf)].join(" "),
	);
}

test("an event stands in the month of each of its days", () => {
	ok("editionContent" in application);
	const three = ["w1x6s2t7n8ep", "n0y8t5h3wcq7", "2h7zv3c8qmxt"];
	const events = sampleEvents().filter(({ id }) => three.includes(id));
	deepStrictEqual(monthsOf(events), [
		"2027-01-01 2h7zv3c8qmxt n0y8t5h3wcq7 w1x6s2t7n8ep",
		"2027-02-01 n0y8t5h3wcq7",
	]);
});

test("an event stands in each month from its first day until it has ended", () => {
	ok("editionContent" in application);
	const night = { start: at(23), end: at(26) };
	const shows = [once("2027-01-31"), once("2027-04-01")];
	const schedules: readonly (readonly [Schedule, string])[] = [
		[listed(once("2027-01-01")), "01"],
		[listed(once("2027-01-31")), "01"],
		[listed(once("2027-01-31", night)), "01 02"],
		[listed(...shows), "01 02 03 04"],
		[listed(once("2027-01-31", { status: "cancelled" })), "01"],
		[listed(once("2027-01-30", { status: "postponed" })), "01 02 03 04"],
		[listed(once("2027-01-31", { status: "postponed" })), "01 02 03 04"],
		[listed(once("2027-02-01", { status: "postponed" })), "02 03 04 05"],
		[lasting("2027-01-30", "2027-02-01"), "01 02"],
		[lasting("2027-01-01", "2027-01-31"), "01"],
		[lasting("2027-01-31", "2027-04-01"), "01 02 03 04"],
		[lasting("2027-01-01", "2027-01-31", night), "01 02"],
	];
	for (const [schedule, expected] of schedules) {
		const later = eventOf("z", listed(once("2027-06-05")));
		const months = monthsOf([eventOf("a", schedule), later]);
		const held = months.filter((month) => month.includes(" a"));
		strictEqual(held.map((month) => month.slice(5, 7)).join(" "), expected);
	}
});

test("the months end with the last day that a view of entries names", () => {
	ok("editionContent" in application);
	const march = everyDay("2027-03-01", "2027-03-31");
	const schedules: readonly (readonly [Schedule, string])[] = [
		[lasting("2027-01-05", "2037-01-05"), "2027-01-01 a"],
		[
			lasting("2027-01-05", "2027-06-20", { cancelledDays: march }),
			"2027-01-01 a, 2027-02-01 a, 2027-03-01 a",
		],
		[
			lasting("2027-01-05", "2027-04-20", {
				closedDays: march,
				status: "cancelled",
			}),
			"2027-01-01 a, 2027-02-01 a, 2027-03-01 a, 2027-04-01 a",
		],
		[listed(once("2027-01-31", { status: "postponed" })), "2027-01-01 a"],
	];
	for (const [schedule, expected] of schedules) {
		strictEqual(monthsOf([eventOf("a", schedule)]).join(", "), expected);
	}
});

test("a month without a row is not listed and another year follows", () => {
	ok("editionContent" in application);
	const schedules: readonly (readonly [name: string, Schedule])[] = [
		["b", listed(once("2026-12-31"))],
		["a", listed(once("2028-02-29"), once("2028-02-01"))],
		["c", listed(once("2026-12-30"), once("2027-01-02"))],
	];
	const events = schedules.map(([name, schedule]) => eventOf(name, schedule));
	deepStrictEqual(monthsOf(events), [
		"2026-12-01 b c",
		"2027-01-01 c",
		"2028-02-01 a",
	]);
	deepStrictEqual(monthsOf([]), []);
});

test("the months of the earliest days stand in the order of the calendar", () => {
	ok("editionContent" in application);
	const aroundDayTenThousand = [
		eventOf("a", listed(once("1997-06-02"))),
		eventOf("b", listed(once("1997-04-30"))),
	];
	deepStrictEqual(monthsOf(aroundDayTenThousand), [
		"1997-04-01 b",
		"1997-06-01 a",
	]);
	const fromTheFirstDay = [
		eventOf("a", lasting("-271821-04-25", "-271821-05-02")),
		eventOf("b", listed(once("-271821-06-15"))),
	];
	deepStrictEqual(monthsOf(fromTheFirstDay), [
		"-271821-04-25 a",
		"-271821-05-01 a",
		"-271821-06-01 b",
	]);
});
