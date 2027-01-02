import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, day, hours, STATUSES, span } from "./schedule-values.ts";
import { lasting, listed, once } from "./view-values.ts";

const untimed = { start: undefined, end: undefined, lastEntry: undefined };

test("daysAhead lists each show from today on that takes place", () => {
	ok("daysAhead" in domain);
	const evening = { start: at(18), end: at(20), lastEntry: at(19) };
	const schedule = listed(
		once(20_827, { start: at(25) }),
		once(20_828, { ...evening, status: "movedOnline" }),
		once(20_828, { start: at(13) }),
		once(20_828, { start: at(9), status: "cancelled" }),
		once(20_829, { status: "postponed" }),
		once(20_830, { status: "rescheduled" }),
	);
	const later = { day: day(20_830), ...untimed, status: "rescheduled" };
	deepStrictEqual(domain.daysAhead(schedule, day(20_828)), [
		{ day: 20_828, ...untimed, start: at(13), status: "scheduled" },
		{ day: 20_828, ...evening, status: "movedOnline" },
		later,
	]);
	deepStrictEqual(domain.daysAhead(schedule, day(20_829)), [later]);
	deepStrictEqual(domain.daysAhead(schedule, day(20_831)), []);
});

test("daysAhead lists each open day of a span with the hours of that day", () => {
	ok("daysAhead" in domain);
	const schedule = lasting(span(20_820, 20_825, [20_822]), {
		cancelledDays: [20_821, 20_824].map(day),
		specialHours: [hours(20_823), hours(20_825, 9, 12, at(11))],
	});
	const usual = { start: at(10), end: at(18), lastEntry: undefined };
	const closing = { start: at(9), end: at(12), lastEntry: at(11) };
	const first = { day: day(20_820), ...usual, status: "scheduled" };
	const fourth = { day: day(20_823), ...untimed, status: "scheduled" };
	const last = { day: day(20_825), ...closing, status: "scheduled" };
	const cases: [today: number, listed: object[]][] = [
		[20_819, [first, fourth, last]],
		[20_820, [first, fourth, last]],
		[20_821, [fourth, last]],
		[20_823, [fourth, last]],
		[20_824, [last]],
		[20_825, [last]],
		[20_826, []],
	];
	for (const [today, expected] of cases) {
		deepStrictEqual(domain.daysAhead(schedule, day(today)), expected);
	}
});

test("daysAhead lists no day of a run that is called off as a whole", () => {
	ok("daysAhead" in domain);
	const counts = STATUSES.map((status) => {
		const schedule = lasting(span(20_820, 20_829), { status });
		return [status, domain.daysAhead(schedule, day(20_822)).length];
	});
	deepStrictEqual(counts, [
		["scheduled", 8],
		["cancelled", 0],
		["postponed", 0],
		["rescheduled", 8],
		["movedOnline", 8],
	]);
});
