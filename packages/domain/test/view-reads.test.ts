import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, span } from "./schedule-values.ts";
import { event, lasting, listed, once } from "./view-values.ts";

function readsOfEachView(schedule: domain.Schedule): PropertyKey[][] {
	const { dailyEntries, runningEntries, changedEntries } = domain;
	return [dailyEntries, runningEntries, changedEntries].map((view) => {
		const reads: PropertyKey[] = [];
		const watched = new Proxy(schedule, {
			get: (target, name): unknown => {
				reads.push(name);
				return Reflect.get(target, name);
			},
		});
		view([event("a", watched)], between(11, 12));
		return reads;
	});
}

test("the views read no field of a span from a list of shows", () => {
	ok("changedEntries" in domain);
	const list = listed(once(10), once(11, { status: "cancelled" }));
	const names = readsOfEachView(list).map((reads) => [...new Set(reads)]);
	const both = ["kind", "occurrences"];
	deepStrictEqual(names, [both, ["kind"], both]);
});

test("the views read a run of ten years as often as a run of eight days", () => {
	ok("changedEntries" in domain);
	const [long, short] = [3_650, 8].map((length) => {
		const run = lasting(span(10, 9 + length));
		return readsOfEachView(run).map((reads) => reads.length);
	});
	deepStrictEqual(long, short);
	strictEqual(long?.length, 3);
});
