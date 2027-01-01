import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as application from "../../src/index.ts";
import { eventOf } from "../editions.ts";
import { listed, once } from "../schedules.ts";
import { agreeInEachRange } from "../view-agreement.ts";
import { everyList } from "./month-scope.ts";

const DATES = [
	"2026-12-31",
	"2027-01-30",
	"2027-01-31",
	"2027-02-01",
	"2027-03-01",
	"2027-04-30",
	"2027-05-01",
	"2027-05-02",
];

test("the scope of the month rule holds each list of one or two days", () => {
	ok("rowsWithin" in application);
	strictEqual(everyList().length, 740);
});

test("each view of an edition needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	const events = everyList().map((each, at) => eventOf(String(at), each));
	const later = eventOf("z", listed(once("2027-06-05")));
	await agreeInEachRange([...events, later], DATES);
});

test("each view of one event needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	for (const schedule of everyList()) {
		await agreeInEachRange([eventOf("a", schedule)], DATES);
	}
});
