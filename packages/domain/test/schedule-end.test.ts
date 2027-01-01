import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import {
	accepted,
	at,
	basic,
	day,
	earlierEntriesFor,
	held,
	key,
	moment,
	period,
	span,
	spanned,
} from "./schedule-values.ts";

const OTHERS: readonly domain.Status[] = [
	"scheduled",
	"cancelled",
	"rescheduled",
	"movedOnline",
];

function listed(...occurrences: domain.Occurrence[]): domain.Dated {
	const made = domain.dated(occurrences);
	ok(made.ok);
	return made.value;
}

test("hasEnded waits until the last day of a schedule has passed", () => {
	ok("hasEnded" in domain);
	const untimed = listed(held(20_810));
	const both = listed(held(20_810, at(19)), held(20_805, at(19)));
	const run = spanned(span(20_800, 20_810, [20_809]));
	for (const schedule of [untimed, both, run]) {
		strictEqual(domain.hasEnded(schedule, day(20_806)), false);
		strictEqual(domain.hasEnded(schedule, day(20_810)), false);
		strictEqual(domain.hasEnded(schedule, day(20_811)), true);
	}
});

test("hasEnded waits one more day when the hours reach into the next day", () => {
	ok("hasEnded" in domain);
	const none = { start: undefined, end: undefined, lastEntry: undefined };
	const start = at(19);
	const cases: [number, Partial<domain.Hours>][] = [
		[20_811, {}],
		[20_811, { start: at(23, 59) }],
		[20_812, { start: at(24) }],
		[20_812, { start: at(25, 30) }],
		[20_811, { start, lastEntry: at(23, 59) }],
		[20_812, { start, lastEntry: at(24) }],
		[20_811, { start, end: at(24) }],
		[20_812, { start, end: at(24, 1) }],
		[20_811, { start, end: at(24), lastEntry: at(23, 59) }],
		[20_812, { start, end: at(24), lastEntry: at(24) }],
		[20_812, { start, end: at(29), lastEntry: at(23) }],
	];
	for (const [first, stated] of cases) {
		const times = { ...none, ...stated };
		const now = { ...basic, ...times, key: key("night"), day: day(20_810) };
		const one = listed(accepted(domain.occurrence(now)));
		const week = spanned({ ...span(20_804, 20_810), ...times });
		for (const schedule of [one, week]) {
			strictEqual(domain.hasEnded(schedule, day(first - 1)), false);
			strictEqual(domain.hasEnded(schedule, day(first)), true);
		}
	}
});

function once(on: number, status: domain.Status): domain.Occurrence {
	const now = { ...moment(on, 19), key: key(`on-${on}`), status };
	const previous = earlierEntriesFor(status, moment(20_700));
	return accepted(domain.occurrence({ ...basic, ...now, previous }));
}

test("hasEnded keeps a postponed entry until 90 days after its last day", () => {
	ok("hasEnded" in domain);
	const week: domain.Span = { ...span(20_800, 20_806), status: "postponed" };
	const cases: [number, domain.Schedule][] = [
		[20_890, listed(once(20_800, "postponed"))],
		[20_896, spanned(week)],
		[20_896, spanned({ ...week, cancelledDays: [day(20_806)] })],
		[21_089, spanned({ ...span(20_819, 20_999), status: "postponed" })],
	];
	for (const [first, schedule] of cases) {
		strictEqual(domain.hasEnded(schedule, day(first - 89)), false);
		strictEqual(domain.hasEnded(schedule, day(first - 1)), false);
		strictEqual(domain.hasEnded(schedule, day(first)), true);
		strictEqual(domain.hasEnded(schedule, day(first + 1)), true);
	}
	const mixed = listed(once(20_800, "postponed"), once(20_850, "scheduled"));
	strictEqual(domain.hasEnded(mixed, day(20_851)), false);
	strictEqual(domain.hasEnded(mixed, day(20_890)), true);
});

test("hasEnded waits only until the last day for every other status", () => {
	ok("hasEnded" in domain);
	for (const status of OTHERS) {
		const previous = earlierEntriesFor(status, period(20_700));
		const one = listed(once(20_806, status));
		const week = spanned({ ...span(20_800, 20_806), previous, status });
		for (const schedule of [one, week]) {
			strictEqual(domain.hasEnded(schedule, day(20_806)), false);
			strictEqual(domain.hasEnded(schedule, day(20_807)), true);
		}
	}
});
