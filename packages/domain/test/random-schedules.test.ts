import { ok } from "node:assert/strict";
import { test } from "node:test";
import {
	array,
	assert,
	constantFrom,
	integer,
	option,
	property,
	record,
	tuple,
	uniqueArray,
} from "fast-check";
import * as domain from "../src/index.ts";
import {
	compareAhead,
	compareChanged,
	compareDaily,
	compareRunning,
	countCovered,
	everyDay,
} from "./exhaustive/view-comparison.ts";
import { everySpan } from "./exhaustive/view-scope.ts";
import { at, between, STATUSES } from "./schedule-values.ts";
import { event, listed, once } from "./view-values.ts";

const periods = array(
	tuple(integer({ min: 9, max: 160 }), integer({ min: 0, max: 40 })),
	{ minLength: 4, maxLength: 4 },
);

function compareViews(
	events: readonly domain.Scheduled[],
	asked: readonly [first: number, more: number][],
): void {
	const ranges = [
		...asked.map(([first, more]) => between(first, first + more)),
		...asked.map(([first]) => between(first, everyDay().last)),
	];
	const scope = { events, ranges };
	compareDaily(scope);
	compareRunning(scope);
	compareChanged(scope);
	compareAhead(scope);
	countCovered(scope);
}

test("the views agree with the model for random lists of up to 30 shows", async () => {
	ok("changedEntries" in domain);
	const often = ["cancelled", "cancelled", "cancelled", "postponed"] as const;
	const show = record({
		on: integer({ min: 10, max: 40 }),
		hour: option(integer({ min: 0, max: 47 }), { nil: undefined }),
		status: constantFrom(...STATUSES, ...often),
	});
	const shows = uniqueArray(show, {
		minLength: 1,
		maxLength: 30,
		selector: ({ on, hour }) => (hour === undefined ? `${on}` : on * 24 + hour),
	});
	const agreeing = property(shows, periods, (held, asked) => {
		const occurrences = held.map(({ on, hour, status }) =>
			once(on, { start: hour === undefined ? undefined : at(hour), status }),
		);
		compareViews([event("a", listed(...occurrences))], asked);
	});
	await assert(agreeing);
});

test("the views agree with the model for random spans of up to 100 days", async () => {
	ok("changedEntries" in domain);
	const outer = constantFrom("open", "cancelled");
	const kind = constantFrom("open", "closed", "cancelled");
	const block = tuple(kind, integer({ min: 1, max: 14 })).map(
		([each, length]) => Array.from({ length }, () => each),
	);
	const inner = array(block, { maxLength: 7 });
	const agreeing = property(
		tuple(outer, inner, outer),
		periods,
		([first, blocks, last], asked) => {
			const { events } = everySpan([[first, ...blocks.flat(), last]]);
			compareViews(events, asked);
		},
	);
	await assert(agreeing);
});
