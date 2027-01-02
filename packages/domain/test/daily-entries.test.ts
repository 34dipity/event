import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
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

test("dailyEntries orders two IDs by their code units", () => {
	ok("dailyEntries" in domain);
	const ids = [
		"z00000000001",
		"9zzzzzzzzzzz",
		"z00000000000",
		"0zzzzzzzzzzz",
		"a00000000000",
	];
	const events = ids.map((id) => event(id, listed(once(20_820))));
	const entries = domain.dailyEntries(events, between(20_820, 20_820));
	deepStrictEqual(
		entries.map((each) => each.event),
		[3, 1, 4, 2, 0].map((place) => events[place]),
	);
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

test("dailyEntries lists a run once on the day on which it opens", () => {
	ok("dailyEntries" in domain);
	const cases: [closed: number[], cancelled: number[], opening: number][] = [
		[[], [], 20_820],
		[[20_821], [20_822], 20_820],
		[[], [20_820], 20_821],
		[[20_822], [20_820], 20_821],
		[[20_821], [20_820], 20_822],
		[[20_822, 20_821], [20_823, 20_820, 20_825], 20_824],
	];
	for (const [closed, cancelled, opening] of cases) {
		const cancelledDays = cancelled.map(day);
		const run = lasting(span(20_820, 20_827, closed), { cancelledDays });
		const fair = event("a", run);
		const whole = { rank: "run", end: undefined, lastDay: 20_827 };
		deepStrictEqual(domain.dailyEntries([fair], between(20_820, 20_827)), [
			{ day: opening, ...whole, status: "scheduled", event: fair },
		]);
	}
});

test("dailyEntries names the last day on which a run takes place", () => {
	ok("dailyEntries" in domain);
	const cases: [closed: number[], cancelled: number[], closing: number][] = [
		[[], [], 20_827],
		[[20_826], [20_825], 20_827],
		[[], [20_827], 20_826],
		[[20_825], [20_827], 20_826],
		[[20_826], [20_827], 20_825],
		[[20_826, 20_825], [20_827, 20_824, 20_822], 20_823],
		[[20_826, 20_825, 20_824], [20_827, 20_823, 20_822, 20_821], 20_820],
	];
	for (const [closed, cancelled, closing] of cases) {
		const cancelledDays = cancelled.map(day);
		const run = lasting(span(20_820, 20_827, closed), { cancelledDays });
		const range = between(20_820, 20_827);
		const entries = domain.dailyEntries([event("a", run)], range);
		const days = entries.map((each) => [each.day, each.lastDay]);
		deepStrictEqual(days, [[20_820, closing]]);
	}
});

test("dailyEntries compares the days off of a run as numbers", () => {
	ok("dailyEntries" in domain);
	const cases: [first: number, last: number, off: number[], held: string][] = [
		[-2, 5, [-2, -1, 0], "1 to 5"],
		[-7, 0, [-2, -1, 0], "-7 to -3"],
		[8, 15, [8, 9, 10], "11 to 15"],
		[3, 10, [8, 9, 10], "3 to 7"],
		[99_998, 100_005, [99_998, 99_999, 100_000], "100001 to 100005"],
		[99_993, 100_000, [99_998, 99_999, 100_000], "99993 to 99997"],
	];
	for (const [first, last, off, held] of cases) {
		const run = lasting(span(first, last), { cancelledDays: off.map(day) });
		const fair = event("a", run);
		const entries = domain.dailyEntries([fair], between(first, last));
		const days = entries.map((each) => `${each.day} to ${each.lastDay}`);
		deepStrictEqual(days, [held]);
	}
});

test("dailyEntries lists no run that opens before or after the range", () => {
	ok("dailyEntries" in domain);
	const cancelledDays = [day(20_820)];
	const fair = event("a", lasting(span(20_820, 20_827), { cancelledDays }));
	const cases: [first: number, last: number, entries: number][] = [
		[20_819, 20_820, 0],
		[20_820, 20_821, 1],
		[20_821, 20_822, 1],
		[20_822, 20_827, 0],
	];
	for (const [first, last, count] of cases) {
		const entries = domain.dailyEntries([fair], between(first, last));
		strictEqual(entries.length, count);
	}
});

test("dailyEntries lists the runs of a day after every other entry", () => {
	ok("dailyEntries" in domain);
	const events = [
		event("a", lasting(span(20_820, 20_827))),
		event("b", listed(once(20_820))),
		event("c", listed(once(20_820, { start: at(47, 59) }))),
		event("d", listed(once(20_821))),
	];
	const entries = domain.dailyEntries(events, between(20_820, 20_821));
	deepStrictEqual(shown(entries), [
		"20820 2879 c",
		"20820 unstated b",
		"20820 run a",
		"20821 unstated d",
	]);
});

test("dailyEntries keeps a cancelled or postponed run on its announced days", () => {
	ok("dailyEntries" in domain);
	const cases: [status: domain.Status, day: number, lastDay: number][] = [
		["scheduled", 20_821, 20_826],
		["rescheduled", 20_821, 20_826],
		["movedOnline", 20_821, 20_826],
		["cancelled", 20_820, 20_827],
		["postponed", 20_820, 20_827],
	];
	const range = between(20_820, 20_827);
	const cancelledDays = [day(20_820), day(20_827)];
	for (const [status, on, lastDay] of cases) {
		const run = lasting(span(20_820, 20_827), { cancelledDays, status });
		const fair = event("a", run);
		deepStrictEqual(domain.dailyEntries([fair], range), [
			{ day: on, rank: "run", end: undefined, lastDay, status, event: fair },
		]);
	}
});
