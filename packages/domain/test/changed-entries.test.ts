import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import {
	at,
	between,
	day,
	hours,
	known,
	STATUSES,
	span,
} from "./schedule-values.ts";
import { event, lasting, listed, once, shown } from "./view-values.ts";

function listOf(words: string): domain.Dated {
	const shows = words.split(" ").map((word) => {
		const [, on, letter = "", hour] = /^(\d+)(\w)@?(\d+)?$/.exec(word) ?? [];
		const status = known(STATUSES.find((each) => each.startsWith(letter)));
		const start = hour === undefined ? undefined : at(Number(hour));
		return once(Number(on), { start, status });
	});
	return listed(...shows);
}

function wordsOf(
	entries: readonly domain.DayEntry<domain.Scheduled>[],
): string {
	const words = entries.map(({ day: on, rank, lastDay, status }) => {
		const last = rank === "run" ? `-${lastDay}` : "";
		const start = typeof rank === "number" ? `@${rank / 60}` : "";
		return `${on}${last}${status.charAt(0)}${start}`;
	});
	return words.join(" ");
}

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

test("changedEntries joins neighboring days of one status", () => {
	ok("changedEntries" in domain);
	const cases: [shows: string, entries: string][] = [
		["10c 11c 12s 13c", "10-11c 13c"],
		["10c@13 10s@18 11c", "10c@13 11c"],
		["10s@9 10c@13 11c", "10c@13 11c"],
		["10c@13 10c@18", "10c@13 10c@18"],
		["10c 11p", "10c 11p"],
		["10c@13 10c@18 15c", "10-15c"],
		["10c 11c@9 11p 12p", "10c 11c@9 11p 12p"],
		["9p 10p 11p 12p 13c", "9-12p 13c"],
		["10c 11r 12c 14c", "10c 12-14c"],
		["9m 10c 11p 12c", "10c 11p 12c"],
		["10c@9 10s@18 11c@9 11s@18", "10c@9 11c@9"],
		["1c@9 1s@18 2c", "1c@9 2c"],
	];
	for (const [shows, entries] of cases) {
		const fair = event("a", listOf(shows));
		const found = domain.changedEntries([fair], between(1, 15));
		strictEqual(wordsOf(found), entries);
	}
});

test("changedEntries lists a cancelled occurrence only inside the range", () => {
	ok("changedEntries" in domain);
	const fair = event("a", listOf("9c 10s 11c 12s 13c 14s 15c"));
	const entries = domain.changedEntries([fair], between(11, 13));
	strictEqual(wordsOf(entries), "11c 13c");
});

test("changedEntries joins cancelled days over the closed days between them", () => {
	ok("changedEntries" in domain);
	const cases: [closed: number[], off: number[], entries: string][] = [
		[[13], [10, 11, 12, 14], "10-14c"],
		[[11, 12], [10, 13], "10-13c"],
		[[11], [10, 13], "10c@10 13c@10"],
		[[9, 11, 15], [10, 12, 14], "10-12c 14c@10"],
		[[10, 12], [11], "11c@10"],
		[[], [8, 9, 19, 20], "8-9c 19-20c"],
	];
	for (const [closed, off, entries] of cases) {
		const run = lasting(span(8, 20, closed), { cancelledDays: off.map(day) });
		const found = domain.changedEntries([event("a", run)], between(8, 20));
		strictEqual(wordsOf(found), entries);
	}
});

test("changedEntries lists a joined entry when one of its days lies in the range", () => {
	ok("changedEntries" in domain);
	const cancelledDays = [10, 12, 14].map(day);
	const run = lasting(span(8, 20, [11, 13]), { cancelledDays });
	const cases: [first: number, last: number, entries: string][] = [
		[8, 9, ""],
		[9, 10, "10-14c"],
		[11, 11, ""],
		[12, 12, "10-14c"],
		[13, 13, ""],
		[14, 20, "10-14c"],
		[15, 20, ""],
	];
	for (const schedule of [listOf("10c 12c 14c"), run]) {
		for (const [first, last, entries] of cases) {
			const range = between(first, last);
			const found = domain.changedEntries([event("a", schedule)], range);
			strictEqual(wordsOf(found), entries);
		}
	}
});

test("changedEntries joins no postponed show that has ended", () => {
	ok("changedEntries" in domain);
	const cases: [shows: string, first: number, last: number, entries: string][] =
		[
			["10p@13 11p@25", 99, 120, "10-11p"],
			["10p@13 11p@25", 100, 120, "11p@25"],
			["10p@13 10p@25", 100, 120, "10p@25"],
			["10p@13 10p@25 11p@13", 100, 120, "10-11p"],
			["10p 400p", 50, 60, "10-400p"],
			["10p 400p", 200, 210, ""],
			["10p 400p", 399, 401, "400p"],
			["10c 400c", 399, 401, "10-400c"],
			["10c 11s 400c", 399, 401, "400c"],
			["10c 11p 400c", 100, 400, "11p 400c"],
			["10c 11p 400c", 101, 400, "10-400c"],
			["10c@10 10p@13 400c", 99, 400, "10p@13 400c"],
			["10c@10 10p@13 400c", 100, 400, "10-400c"],
		];
	for (const [shows, first, last, entries] of cases) {
		const fair = event("a", listOf(shows));
		const found = domain.changedEntries([fair], between(first, last));
		strictEqual(wordsOf(found), entries);
	}
});

test("changedEntries orders like the daily view", () => {
	ok("changedEntries" in domain);
	const status = "cancelled";
	const events = [
		event("a", listed(once(20_821, { status }))),
		event("b", lasting(span(20_820, 20_827), { status })),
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
		"20820 run b",
		"20821 unstated a",
	]);
});

test("changedEntries keeps a postponed entry until it has ended", () => {
	ok("changedEntries" in domain);
	const status = "postponed";
	const late = once(20_810, { status, start: at(25) });
	const parts: Partial<domain.Span> = { status, cancelledDays: [day(20_811)] };
	const cases: [schedule: domain.Schedule, entries: string[]][] = [
		[listed(once(20_810, { status })), ["20810 unstated a"]],
		[listed(late), ["20810 1500 a"]],
		[lasting(span(20_810, 20_812), parts), ["20810 600 a", "20812 600 a"]],
		[lasting(span(20_810, 20_816), { status }), ["20810 run a"]],
		[lasting(span(20_805, 20_813), parts), ["20805 run a"]],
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
	strictEqual(wordsOf(entries), "20813-20850p");
});

test("changedEntries joins the changed days of a shorter span", () => {
	ok("changedEntries" in domain);
	const cases: [status: domain.Status, off: number[], entries: string][] = [
		["scheduled", [10, 14], "14c@10"],
		["scheduled", [11, 12], "11-12c"],
		["movedOnline", [12, 14], "12-14c"],
		["scheduled", [12, 15], "12c@10"],
		["scheduled", [15, 16], ""],
		["cancelled", [10, 14], "10-16c"],
		["postponed", [11, 14], "10p@10 12p@10 14c@10"],
		["postponed", [14], "10-12p 14c@10"],
		["postponed", [], "10-16p"],
	];
	for (const [status, off, entries] of cases) {
		const parts = { cancelledDays: off.map(day), status };
		const fair = event("a", lasting(span(10, 16, [13]), parts));
		const found = domain.changedEntries([fair], between(12, 14));
		strictEqual(wordsOf(found), entries);
	}
});

test("changedEntries lists a cancelled run once on its announced first day", () => {
	ok("changedEntries" in domain);
	const cancelledDays = [20_820, 20_823].map(day);
	const run = span(20_820, 20_829, [20_825, 20_826]);
	const fair = event("a", lasting(run, { cancelledDays, status: "cancelled" }));
	const entry = {
		day: 20_820,
		rank: "run",
		end: undefined,
		lastDay: 20_829,
		status: "cancelled",
		event: fair,
	};
	const cases: [first: number, last: number, entries: object[]][] = [
		[20_818, 20_819, []],
		[20_818, 20_820, [entry]],
		[20_823, 20_823, [entry]],
		[20_825, 20_826, []],
		[20_826, 20_827, [entry]],
		[20_829, 20_840, [entry]],
		[20_830, 20_840, []],
	];
	for (const [first, last, entries] of cases) {
		const found = domain.changedEntries([fair], between(first, last));
		deepStrictEqual(found, entries);
	}
});

test("changedEntries lists no postponed entry after the range", () => {
	ok("changedEntries" in domain);
	const status = "postponed";
	const events = [
		event("a", lasting(span(20_823, 20_830), { status })),
		event("b", listed(once(20_823, { status }))),
		event("c", lasting(span(20_823, 20_824), { status })),
	];
	const listedBy = (last: number): object[] => {
		const entries = domain.changedEntries(events, between(20_820, last));
		return entries.map((each) => each.event);
	};
	deepStrictEqual(listedBy(20_822), []);
	const inOrder = [1, 0, 2].map((place) => events[place]);
	deepStrictEqual(listedBy(20_823), inOrder);
});

test("changedEntries joins the cancelled days of a run that takes place", () => {
	ok("changedEntries" in domain);
	const run = lasting(span(20_820, 20_829, [20_825]), {
		cancelledDays: [20_820, 20_822, 20_824, 20_826, 20_828].map(day),
		specialHours: [hours(20_822), hours(20_824, 9)],
		status: "movedOnline",
	});
	const fair = event("a", run);
	const shared = { status: "cancelled", event: fair };
	const untimed = { rank: "unstated", end: undefined, lastDay: undefined };
	const timed = { rank: at(10), end: at(18), lastDay: undefined };
	const joined = { rank: "run", end: undefined, lastDay: 20_826 };
	deepStrictEqual(domain.changedEntries([fair], between(20_821, 20_829)), [
		{ day: 20_822, ...untimed, ...shared },
		{ day: 20_824, ...joined, ...shared },
		{ day: 20_828, ...timed, ...shared },
	]);
});
