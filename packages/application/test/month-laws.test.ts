import { ok } from "node:assert/strict";
import { test } from "node:test";
import { sampleEvents } from "@event/samples";
import { assert, asyncProperty, property } from "fast-check";
import * as application from "../src/index.ts";
import { generatedEvents } from "./generated-events.ts";
import {
	agreeInEachRange,
	endWithTheMonths,
	fillTheLastMonth,
} from "./view-agreement.ts";

const DATES = [
	"2026-12-01",
	"2026-12-31",
	"2027-01-01",
	"2027-01-31",
	"2027-02-01",
	"2027-02-14",
	"2027-03-31",
	"2027-04-01",
	"2027-09-28",
	"2028-02-29",
];

test("each view of the samples needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	await agreeInEachRange(sampleEvents(), DATES);
	endWithTheMonths(sampleEvents(), DATES);
});

test("each view of generated events needs the months of its range alone", async () => {
	ok("rowsWithin" in application);
	const same = asyncProperty(generatedEvents(), (events) =>
		agreeInEachRange(events, DATES),
	);
	await assert(same);
});

test("the months of generated events end with the last entry of a view", async () => {
	ok("editionContent" in application);
	const complete = property(generatedEvents(), (events) => {
		fillTheLastMonth(events);
		endWithTheMonths(events, DATES);
	});
	await assert(complete);
});
