import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day } from "./schedule-values.ts";

const FURTHEST = 100_000_000;

test("rangeOf returns stated days as they stand", () => {
	ok("rangeOf" in domain);
	const today = day(20_820);
	for (const range of [
		between(20_827, 20_829),
		between(20_700, 20_700),
		{ first: day(20_700), last: undefined },
	]) {
		const found = domain.rangeOf({ kind: "days", ...range }, today);
		deepStrictEqual(found, range);
	}
});

test("rangeOf leaves the last day of the upcoming days open", () => {
	ok("rangeOf" in domain);
	for (const today of [20_820, -FURTHEST, FURTHEST]) {
		const found = domain.rangeOf({ kind: "upcoming" }, day(today));
		deepStrictEqual(found, { first: today, last: undefined });
	}
});

test("rangeOf gives today or tomorrow as a single day", () => {
	ok("rangeOf" in domain);
	const cases: [today: number, tomorrow: number][] = [
		[20_820, 20_821],
		[20_849, 20_850],
		[-1, 0],
		[-FURTHEST, 1 - FURTHEST],
		[FURTHEST - 1, FURTHEST],
		[FURTHEST, FURTHEST],
	];
	for (const [now, next] of cases) {
		const today = domain.rangeOf({ kind: "today" }, day(now));
		deepStrictEqual(today, { first: now, last: now });
		const tomorrow = domain.rangeOf({ kind: "tomorrow" }, day(now));
		deepStrictEqual(tomorrow, { first: next, last: next });
	}
});
