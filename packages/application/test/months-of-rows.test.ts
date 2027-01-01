import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import type { EventRecord, Schedule } from "@event/domain";
import { sampleEvents } from "@event/samples";
import * as application from "../src/index.ts";
import { contentOf, eventOf, nameOf } from "./editions.ts";
import { dateOf, listed, once } from "./schedules.ts";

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
