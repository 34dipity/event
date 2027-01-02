import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { countsOf } from "./enumeration.ts";
import {
	compareChanged,
	compareDaily,
	compareRunning,
} from "./view-comparison.ts";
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
