import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { type DayRange, instant } from "@event/domain";
import * as application from "../src/index.ts";
import { known } from "./checked.ts";
import { dateOf, on } from "./schedules.ts";

function editionWith(
	months: readonly string[],
	rows: application.Edition["rows"],
): application.Edition {
	const publishedAt = known(instant(0));
	return { publishedAt, months: months.map(on), areas: [], rows };
}

function between(first: string, last: string): DayRange {
	return { first: on(first), last: on(last) };
}

test("a range reads each listed month that it touches and no other one", async () => {
	ok("rowsWithin" in application);
	const months = ["2027-01-01", "2027-03-01", "2027-04-01"];
	const ranges = [
		["2026-12-01", "2026-12-31", ""],
		["2026-12-31", "2027-01-01", "01"],
		["2027-01-31", "2027-02-28", "01"],
		["2027-02-01", "2027-02-28", ""],
		["2027-02-01", "2027-03-01", "03"],
		["2027-03-31", "2027-04-01", "03 04"],
		["2027-01-15", "2027-04-15", "01 03 04"],
		["2027-04-30", "2027-04-30", "04"],
		["2027-05-01", "2027-05-01", "04"],
		["2037-01-01", "2037-12-31", "04"],
	] as const;
	for (const [first, last, expected] of ranges) {
		const asked: string[] = [];
		const edition = editionWith(months, async (month) => {
			asked.push(dateOf(month).slice(5, 7));
			return { ok: true, value: [] };
		});
		await application.rowsWithin(edition, between(first, last));
		strictEqual(asked.join(" "), expected);
	}
});
