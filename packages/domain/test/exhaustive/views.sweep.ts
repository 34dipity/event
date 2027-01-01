import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	compareChanged,
	compareDaily,
	compareRunning,
} from "./view-comparison.ts";
import { everyPattern, everySpan } from "./view-scope.ts";

test("the views agree with a list of every day for spans of 2 to 9 days", () => {
	ok("changedEntries" in domain);
	const scope = everySpan(everyPattern([2, 3, 4, 5, 6, 7, 8, 9]));
	strictEqual(scope.events.length, 64_325);
	strictEqual(compareDaily(scope), 4_245_450);
	strictEqual(compareRunning(scope), 4_245_450);
	strictEqual(compareChanged(scope), 4_245_450);
});
