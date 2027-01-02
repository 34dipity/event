import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { between } from "../schedule-values.ts";
import { agree, countCovered, everyDay } from "./view-comparison.ts";
import { dayLine, isHeld, liesIn, listedDays, runLine } from "./view-model.ts";
import { chosenSpans, everyList, everyNeighborhood } from "./view-scope.ts";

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

test("the changes view covers each changed show once and no show that is held", () => {
	ok("changedEntries" in domain);
	strictEqual(countCovered(everyList()), 1_845);
	strictEqual(countCovered(everyNeighborhood(3)), 5_064);
	strictEqual(countCovered(chosenSpans()), 11_995);
});

test("a run never closes before it opens", () => {
	ok("dailyEntries" in domain);
	const entries = domain.dailyEntries(chosenSpans().events, everyDay());
	const runs = entries.filter((each) => each.rank === "run");
	strictEqual(runs.length, 1_545);
	ok(runs.every(({ day, lastDay }) => day <= lastDay));
	ok(runs.some(({ day, lastDay }) => day === lastDay));
});

test("a running entry names the next day on which its run takes place", () => {
	ok("runningEntries" in domain && "daysAhead" in domain);
	const { events, ranges } = chosenSpans();
	for (const { first, last } of ranges) {
		for (const entry of domain.runningEntries(events, { first, last })) {
			const { firstDay, nextDay, lastDay, event } = entry;
			const [next] = domain.daysAhead(event.schedule, first);
			strictEqual(nextDay, next?.day);
			ok(firstDay < first && nextDay <= last && nextDay <= lastDay);
		}
	}
});

function startsBy({ schedule }: domain.Scheduled, last: number): boolean {
	return schedule.kind === "spanned"
		? schedule.firstDay <= last
		: schedule.occurrences.some((each) => each.day <= last);
}

test("a view needs no event that ended before the range or starts after it", () => {
	ok("changedEntries" in domain);
	const scopes = [everyList(), everyNeighborhood(2), chosenSpans()];
	for (const { events, ranges } of scopes) {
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
