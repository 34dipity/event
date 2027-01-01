import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as application from "../../src/index.ts";
import { eventOf } from "../editions.ts";
import { listed, once } from "../schedules.ts";
import {
	agreeInEachRange,
	endWithTheMonths,
	fillTheLastMonth,
} from "../view-agreement.ts";
import {
	everyList,
	everyRun,
	everySchedule,
	everyShorterSpan,
} from "./month-scope.ts";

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

test("the scope of the month rule holds lists, shorter spans, and runs", () => {
	ok("rowsWithin" in application);
	const scopes = [everyList(), everyShorterSpan(), everyRun()];
	deepStrictEqual(
		scopes.map(({ length }) => length),
		[740, 420, 1_000],
	);
});

test("the last month of each event holds an entry of a view", () => {
	ok("editionContent" in application);
	for (const schedule of everySchedule()) {
		fillTheLastMonth([eventOf("a", schedule)]);
	}
});

test("each view of an edition needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	const events = everySchedule().map((each, at) => eventOf(String(at), each));
	const later = eventOf("z", listed(once("2027-06-05")));
	await agreeInEachRange([...events, later], DATES);
});

test("each view of one event needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	for (const schedule of everySchedule()) {
		await agreeInEachRange([eventOf("a", schedule)], DATES);
	}
});

test("no view holds an entry of one event after its last month", () => {
	ok("editionContent" in application);
	for (const schedule of everySchedule()) {
		endWithTheMonths([eventOf("a", schedule)], DATES);
	}
});
