import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { between } from "../schedule-values.ts";
import { isHeld, liesIn, listedDays } from "./view-model.ts";
import { chosenSpans } from "./view-scope.ts";

test("a run stands in one of two views when it takes place in the range", () => {
	ok("dailyEntries" in domain && "runningEntries" in domain);
	const { events, ranges } = chosenSpans();
	const runs = events.map(listedDays).filter((each) => each.run !== undefined);
	strictEqual(runs.length, 1_540);
	for (const range of ranges) {
		const daily = domain.dailyEntries(events, range);
		const found = [
			...daily.filter((each) => each.rank === "run"),
			...domain.runningEntries(events, range),
		].map((each) => each.event.id);
		const named = new Set(found);
		strictEqual(named.size, found.length);
		const held = runs.filter(({ days }) =>
			days.some((each) => isHeld(each) && liesIn(range)(each)),
		);
		ok(held.every(({ event }) => named.has(event.id)));
	}
});

test("dailyEntries lists a run on a day for which meets is true", () => {
	ok("dailyEntries" in domain);
	const entries = domain
		.dailyEntries(chosenSpans().events, between(10, 17))
		.filter((each) => each.rank === "run");
	strictEqual(entries.length, 1_540);
	for (const { day, event } of entries) {
		strictEqual(domain.meets(event.schedule, between(day, day)), true);
	}
});
