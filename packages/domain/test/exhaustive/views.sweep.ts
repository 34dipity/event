import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	compareChanged,
	compareDaily,
	compareRunning,
	countCovered,
} from "./view-comparison.ts";
import { everyNeighborhood, everyPattern, everySpan } from "./view-scope.ts";

test("the views agree with a list of every day for lists of 1 to 8 shows", () => {
	ok("changedEntries" in domain);
	const scope = everyNeighborhood(8);
	strictEqual(scope.events.length, 65_535);
	strictEqual(compareDaily(scope), 5_111_730);
	strictEqual(compareChanged(scope), 5_111_730);
	strictEqual(countCovered(scope), 393_216);
});

test("the views agree with a list of every day for spans of 2 to 9 days", () => {
	ok("changedEntries" in domain);
	const scope = everySpan(everyPattern([2, 3, 4, 5, 6, 7, 8, 9]));
	strictEqual(scope.events.length, 64_325);
	strictEqual(compareDaily(scope), 4_245_450);
	strictEqual(compareRunning(scope), 4_245_450);
	strictEqual(compareChanged(scope), 4_245_450);
});
