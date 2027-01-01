import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, between, day, hours, span } from "./schedule-values.ts";
import { event, lasting, listed, once, shown } from "./view-values.ts";

test("dailyEntries lists each occurrence whose day lies in the range", () => {
	ok("dailyEntries" in domain);
	const first = once(20_820, { status: "cancelled" });
	const last = once(20_822, { start: at(19), end: at(21) });
	const beyond = [once(20_819), once(20_823)];
	const fair = event("a", listed(...beyond, last, first));
	const shared = { lastDay: undefined, event: fair };
	const off = { rank: "unstated", end: undefined, status: "cancelled" };
	const on = { rank: at(19), end: at(21), status: "scheduled" };
	deepStrictEqual(domain.dailyEntries([fair], between(20_820, 20_822)), [
		{ day: 20_820, ...off, ...shared },
		{ day: 20_822, ...on, ...shared },
	]);
});

test("dailyEntries orders by the day, then the start, then the ID", () => {
	ok("dailyEntries" in domain);
	const events = [
		event("a", listed(once(20_821, { start: at(0) }))),
		event("b", listed(once(20_820))),
		event("c", listed(once(20_820, { start: at(47, 59) }))),
		event("e", listed(once(20_820, { start: at(10) }))),
		event("g", listed(once(20_820, { start: at(10) }))),
		event("d", listed(once(20_820, { start: at(10) }))),
		event("f", listed(once(20_820, { start: at(0) }))),
	];
	const entries = domain.dailyEntries(events, between(20_820, 20_821));
	deepStrictEqual(shown(entries), [
		"20820 0 f",
		"20820 600 d",
		"20820 600 e",
		"20820 600 g",
		"20820 2879 c",
		"20820 unstated b",
		"20821 0 a",
	]);
});

test("dailyEntries keeps the order of two events that share one ID", () => {
	ok("dailyEntries" in domain);
	const twins = [11, 12].map((hour) =>
		event("a", listed(once(20_820, { start: at(10), end: at(hour) }))),
	);
	const entries = domain.dailyEntries(twins, between(20_820, 20_820));
	deepStrictEqual(
		entries.map((each) => each.end),
		[at(11), at(12)],
	);
});

test("dailyEntries lists each open day of a shorter span in the range", () => {
	ok("dailyEntries" in domain);
	const week = lasting(span(20_820, 20_826, [20_822]), {
		cancelledDays: [day(20_823)],
		specialHours: [hours(20_824, 9)],
		status: "movedOnline",
	});
	const fair = event("a", week);
	const shared = { lastDay: undefined, event: fair };
	const usual = { rank: at(10), end: at(18), status: "movedOnline" };
	const own = { rank: at(9), end: undefined, status: "movedOnline" };
	deepStrictEqual(domain.dailyEntries([fair], between(20_821, 20_825)), [
		{ day: 20_821, ...usual, ...shared },
		{ day: 20_823, ...usual, ...shared, status: "cancelled" },
		{ day: 20_824, ...own, ...shared },
		{ day: 20_825, ...usual, ...shared },
	]);
});
