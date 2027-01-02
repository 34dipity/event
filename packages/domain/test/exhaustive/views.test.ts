import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { at } from "../schedule-values.ts";
import { once } from "../view-values.ts";
import { countsOf } from "./enumeration.ts";
import {
	compareAhead,
	compareChanged,
	compareDaily,
	compareRunning,
} from "./view-comparison.ts";
import { stretchesOf } from "./view-model.ts";
import { chosenSpans, everyList, everyNeighborhood } from "./view-scope.ts";

test("the scope of the views holds lists, shorter spans, and runs", () => {
	ok("isRun" in domain);
	const kindOf = ({ schedule }: domain.Scheduled): string => {
		if (schedule.kind === "dated") {
			return "list";
		}
		return domain.isRun(schedule) ? "run" : "shorter span";
	};
	const lists = everyList();
	const spans = chosenSpans();
	deepStrictEqual(countsOf([...lists.events, ...spans.events], kindOf), {
		list: 945,
		"shorter span": 225,
		run: 1_545,
	});
	strictEqual(lists.ranges.length, 28);
	strictEqual(spans.ranges.length, 66);
});

test("the scope of the views holds three shows on neighboring days", () => {
	ok("dated" in domain);
	const { events, ranges } = everyNeighborhood(3);
	const showsOf = ({ schedule }: domain.Scheduled): string =>
		schedule.kind === "dated" ? `${schedule.occurrences.length}` : "a span";
	deepStrictEqual(countsOf(events, showsOf), { 1: 24, 2: 252, 3: 1_512 });
	strictEqual(ranges.length, 78);
});

test("the model of the views joins whole days of one status", () => {
	ok("dated" in domain);
	const cancelled = "cancelled";
	const postponed = "postponed";
	const shows = [
		once(9),
		once(10, { status: cancelled }),
		once(12, { status: cancelled }),
		once(13, { status: cancelled, start: at(10) }),
		once(13, { status: "movedOnline", start: at(18) }),
		once(14, { status: cancelled }),
		once(15, { status: postponed }),
		once(16, { status: postponed, start: at(10) }),
		once(16, { status: postponed, start: at(18) }),
		once(17, { status: cancelled, start: at(10) }),
		once(17, { status: postponed, start: at(18) }),
		once(18, { status: postponed }),
	];
	const days = stretchesOf(shows).map((each) => each.map(({ day }) => day));
	const whole = [[10, 12], [14], [15, 16, 16], [18]];
	deepStrictEqual(days, [...whole, [13], [17], [17]]);
});

test("daysAhead agrees with a list of every day", () => {
	ok("daysAhead" in domain);
	strictEqual(compareAhead(everyList()), 6_615);
	strictEqual(compareAhead(everyNeighborhood(3)), 21_456);
	strictEqual(compareAhead(chosenSpans()), 19_470);
});

test("dailyEntries agrees with a list of every day", () => {
	ok("dailyEntries" in domain);
	strictEqual(compareDaily(everyList()), 26_460);
	strictEqual(compareDaily(everyNeighborhood(3)), 139_464);
	strictEqual(compareDaily(chosenSpans()), 116_820);
});

test("runningEntries agrees with a list of every day", () => {
	ok("runningEntries" in domain);
	strictEqual(compareRunning(everyList()), 26_460);
	strictEqual(compareRunning(chosenSpans()), 116_820);
});

test("changedEntries agrees with a list of every day", () => {
	ok("changedEntries" in domain);
	strictEqual(compareChanged(everyList()), 26_460);
	strictEqual(compareChanged(everyNeighborhood(3)), 139_464);
	strictEqual(compareChanged(chosenSpans()), 116_820);
});
