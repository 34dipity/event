import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { DayRange } from "@event/domain";
import * as application from "../src/index.ts";
import { accepted } from "./checked.ts";
import { contentOf, editionOf, eventOf, nameOf } from "./editions.ts";
import { dateOf, lasting, listed, on, once } from "./schedules.ts";

function editionWith(
	months: readonly string[],
	rows: application.Edition["rows"],
): application.Edition {
	return { ...editionOf(contentOf([])), months: months.map(on), rows };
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

test("a range holds each event of its months once", async () => {
	ok("rowsWithin" in application);
	const edition = editionOf(
		contentOf([
			eventOf("a", lasting("2027-01-30", "2027-03-02")),
			eventOf("b", listed(once("2027-01-31"), once("2027-02-03"))),
			eventOf("c", listed(once("2027-02-28"))),
			eventOf("d", listed(once("2027-03-01"))),
		]),
	);
	const namesIn = async (first: string, last: string): Promise<string> => {
		const range = between(first, last);
		const rows = accepted(await application.rowsWithin(edition, range));
		return rows.map(nameOf).join(" ");
	};
	strictEqual(await namesIn("2027-01-01", "2027-02-28"), "a b c");
	strictEqual(await namesIn("2027-02-01", "2027-03-01"), "a b c d");
	strictEqual(await namesIn("2026-12-01", "2026-12-31"), "");
});

test("an edition without a month gives no row", async () => {
	ok("rowsWithin" in application);
	const edition = editionOf(contentOf([]));
	const range = between("2027-01-01", "2027-12-31");
	const rows = accepted(await application.rowsWithin(edition, range));
	deepStrictEqual(rows, []);
});

test("the months of a range are asked for before the first one answers", async () => {
	ok("rowsWithin" in application);
	const asked: string[] = [];
	const { promise: opened, resolve: open } = Promise.withResolvers<void>();
	const months = ["2027-01-01", "2027-02-01", "2027-03-01"];
	const edition = editionWith(months, async (month) => {
		asked.push(dateOf(month));
		await opened;
		return { ok: true, value: [] };
	});
	const range = between("2027-01-01", "2027-03-31");
	const rows = application.rowsWithin(edition, range);
	deepStrictEqual(asked, months);
	open();
	deepStrictEqual(accepted(await rows), []);
});

test("the first month that fails is the result of its range", async () => {
	ok("rowsWithin" in application);
	const months = ["2027-01-01", "2027-02-01", "2027-03-01"];
	const { promise: later, resolve: fail } = Promise.withResolvers<void>();
	const failure = (file: string): application.CatalogFailure => {
		return { kind: "unreachable", file, cause: undefined };
	};
	const edition = editionWith(months, async (month) => {
		const date = dateOf(month);
		if (date === "2027-01-01") {
			return { ok: true, value: [] };
		}
		if (date === "2027-03-01") {
			fail();
			return { ok: false, reason: failure(date) };
		}
		await later;
		return { ok: false, reason: failure(date) };
	});
	const range = between("2027-01-01", "2027-03-31");
	deepStrictEqual(await application.rowsWithin(edition, range), {
		ok: false,
		reason: failure("2027-02-01"),
	});
});
