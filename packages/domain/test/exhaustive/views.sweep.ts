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

test("the changes view agrees with a list of every day for lists of 1 to 6 shows", () => {
	ok("changedEntries" in domain);
	const scope = everyNeighborhood(6);
	strictEqual(scope.events.length, 41_478);
	strictEqual(compareChanged(scope), 3_235_284);
	strictEqual(countCovered(scope), 218_256);
});

test("the views agree with a list of every day for spans of 2 to 9 days", () => {
	ok("changedEntries" in domain);
	const scope = everySpan(everyPattern([2, 3, 4, 5, 6, 7, 8, 9]));
	strictEqual(scope.events.length, 64_325);
	strictEqual(compareDaily(scope), 4_245_450);
	strictEqual(compareRunning(scope), 4_245_450);
	strictEqual(compareChanged(scope), 4_245_450);
});
