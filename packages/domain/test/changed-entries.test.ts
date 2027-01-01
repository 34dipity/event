import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, between, day, STATUSES } from "./schedule-values.ts";
import { event, listed, once, shown } from "./view-values.ts";

test("changedEntries lists each cancelled or postponed occurrence", () => {
	ok("changedEntries" in domain);
	const starts = [at(10), at(11), at(12), at(13), at(14)];
	const held = STATUSES.map((status, place) =>
		once(20_820, { status, start: starts[place] }),
	);
	const fair = event("a", listed(...held));
	const shared = { day: 20_820, end: undefined, lastDay: undefined };
	deepStrictEqual(domain.changedEntries([fair], between(20_820, 20_820)), [
		{ ...shared, rank: at(11), status: "cancelled", event: fair },
		{ ...shared, rank: at(12), status: "postponed", event: fair },
	]);
});

test("changedEntries lists a cancelled occurrence only inside the range", () => {
	ok("changedEntries" in domain);
	const days = [20_829, 20_830, 20_832, 20_833];
	const held = days.map((on) => once(on, { status: "cancelled" }));
	const fair = event("a", listed(...held));
	const entries = domain.changedEntries([fair], between(20_830, 20_832));
	deepStrictEqual(shown(entries), ["20830 unstated a", "20832 unstated a"]);
});

test("changedEntries orders like the daily view", () => {
	ok("changedEntries" in domain);
	const status = "cancelled";
	const events = [
		event("a", listed(once(20_821, { status }))),
		event("d", listed(once(20_820, { status }))),
		event("f", listed(once(20_820, { status }))),
		event("c", listed(once(20_820, { status }))),
		event("e", listed(once(20_820, { status, start: at(10) }))),
	];
	const entries = domain.changedEntries(events, between(20_820, 20_821));
	deepStrictEqual(shown(entries), [
		"20820 600 e",
		"20820 unstated c",
		"20820 unstated d",
		"20820 unstated f",
		"20821 unstated a",
	]);
});

test("changedEntries keeps a postponed entry until it has ended", () => {
	ok("changedEntries" in domain);
	const status = "postponed";
	const late = once(20_810, { status, start: at(25) });
	const cases: [schedule: domain.Schedule, entries: string[]][] = [
		[listed(once(20_810, { status })), ["20810 unstated a"]],
		[listed(late), ["20810 1500 a"]],
	];
	const year = Array.from({ length: 366 }, (_, index) => 20_820 + index);
	for (const [schedule, entries] of cases) {
		const fair = event("a", schedule);
		const ended = year.map((first) => domain.hasEnded(schedule, day(first)));
		deepStrictEqual([ended.at(0), ended.at(-1)], [false, true]);
		const found = year.map((first) =>
			shown(domain.changedEntries([fair], between(first, first + 30))),
		);
		const kept = ended.map((isOver) => (isOver ? [] : entries));
		deepStrictEqual(found, kept);
	}
});

test("changedEntries judges the end of each occurrence alone", () => {
	ok("changedEntries" in domain);
	const days = [20_455, 20_813, 20_850];
	const held = days.map((on) => once(on, { status: "postponed" }));
	const whole = listed(...held);
	const ended = [...held.map((each) => listed(each)), whole].map((each) =>
		domain.hasEnded(each, day(20_820)),
	);
	deepStrictEqual(ended, [true, false, false, false]);
	const range = between(20_820, 20_830);
	const entries = domain.changedEntries([event("a", whole)], range);
	deepStrictEqual(shown(entries), ["20813 unstated a"]);
});
