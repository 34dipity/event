import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	assert,
	constant,
	constantFrom,
	property,
	shuffledSubarray,
	tuple,
	uniqueArray,
} from "fast-check";
import * as domain from "../src/index.ts";
import { at, between, day, span } from "./schedule-values.ts";
import { event, lasting, listed, once } from "./view-values.ts";

const NAMES = "0 1 9 a b z 10 1a 9z a0 aa z9".split(" ");

function schedules(): domain.Schedule[] {
	const cancelledDays = [day(20_820), day(20_822)];
	return [
		listed(once(20_820)),
		listed(once(20_820, { start: at(10) }), once(20_821, { start: at(10) })),
		listed(once(20_820, { status: "cancelled" }), once(20_822)),
		listed(once(20_819, { status: "postponed", start: at(10) })),
		lasting(span(20_819, 20_822)),
		lasting(span(20_820, 20_823), { status: "postponed" }),
		lasting(span(20_815, 20_830)),
		lasting(span(20_816, 20_830), { cancelledDays }),
		lasting(span(20_820, 20_829), { cancelledDays }),
		lasting(span(20_815, 20_829), { status: "cancelled" }),
	];
}

test("the order of the events changes none of the three views", async () => {
	ok("changedEntries" in domain);
	const range = between(20_820, 20_822);
	const viewsOf = (events: readonly domain.Scheduled[]): object[] => [
		domain.dailyEntries(events, range),
		domain.runningEntries(events, range),
		domain.changedEntries(events, range),
	];
	const drawn = tuple(constantFrom(...NAMES), constantFrom(...schedules()));
	const lists = uniqueArray(
		drawn.map(([name, schedule]) => event(name, schedule)),
		{ selector: ({ id }) => id, minLength: 2 },
	);
	const orders = lists.chain((events) => {
		const every = { minLength: events.length, maxLength: events.length };
		return tuple(constant(events), shuffledSubarray(events, every));
	});
	const same = property(orders, ([events, shuffled]) => {
		deepStrictEqual(viewsOf(shuffled), viewsOf(events));
	});
	await assert(same);
});
