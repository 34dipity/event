import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { between } from "../schedule-values.ts";
import { agree } from "./view-comparison.ts";
import { dayLine, isHeld, liesIn, listedDays, runLine } from "./view-model.ts";
import { chosenSpans, everyList } from "./view-scope.ts";

test("a run stands in one of two views when it takes place in the range", () => {
	ok("dailyEntries" in domain && "runningEntries" in domain);
	const { events, ranges } = chosenSpans();
	const runs = events.map(listedDays).filter((each) => each.run !== undefined);
	strictEqual(runs.length, 1_545);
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
	strictEqual(entries.length, 1_545);
	for (const { day, event } of entries) {
		strictEqual(domain.meets(event.schedule, between(day, day)), true);
	}
});

function startsBy({ schedule }: domain.Scheduled, last: number): boolean {
	return schedule.kind === "spanned"
		? schedule.firstDay <= last
		: schedule.occurrences.some((each) => each.day <= last);
}

test("a view needs no event that ended before the range or starts after it", () => {
	ok("changedEntries" in domain);
	for (const { events, ranges } of [everyList(), chosenSpans()]) {
		for (const range of ranges) {
			const { first, last } = range;
			const lasting = events.filter(
				(each) => !domain.hasEnded(each.schedule, first),
			);
			const needed = lasting.filter((each) => startsBy(each, last));
			for (const view of [domain.dailyEntries, domain.changedEntries]) {
				const found = view(needed, range).map(dayLine);
				agree(found, view(events, range).map(dayLine), range);
			}
			const found = domain.runningEntries(needed, range).map(runLine);
			agree(found, domain.runningEntries(events, range).map(runLine), range);
			const open = { first, last: undefined };
			const rest = domain.runningEntries(lasting, open).map(runLine);
			agree(rest, domain.runningEntries(events, open).map(runLine), open);
		}
	}
});
