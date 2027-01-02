import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day, STATUSES, span } from "./schedule-values.ts";
import { event, lasting, listed, once } from "./view-values.ts";

test("runningEntries lists a run that opened before the range", () => {
	ok("runningEntries" in domain);
	const fair = event("a", lasting(span(20_820, 20_827)));
	const status = "scheduled";
	const entry = { firstDay: 20_820, lastDay: 20_827, status, event: fair };
	const cases: [first: number, last: number, entries: object[]][] = [
		[20_819, 20_830, []],
		[20_820, 20_820, []],
		[20_821, 20_821, [{ ...entry, nextDay: 20_821 }]],
		[20_827, 20_830, [{ ...entry, nextDay: 20_827 }]],
		[20_828, 20_830, []],
	];
	for (const [first, last, entries] of cases) {
		const range = between(first, last);
		deepStrictEqual(domain.runningEntries([fair], range), entries);
	}
});

test("runningEntries lists a run from the day after its opening", () => {
	ok("runningEntries" in domain);
	const cancelledDays = [day(20_820)];
	const run = lasting(span(20_820, 20_827, [20_821]), { cancelledDays });
	const fair = event("a", run);
	const openedBy = (first: number): number[] => {
		const entries = domain.runningEntries([fair], between(first, 20_827));
		return entries.map(({ firstDay }) => firstDay);
	};
	deepStrictEqual(openedBy(20_821), []);
	deepStrictEqual(openedBy(20_822), []);
	deepStrictEqual(openedBy(20_823), [20_822]);
});

test("runningEntries lists no occurrence and no shorter span", () => {
	ok("runningEntries" in domain);
	const events = [
		event("a", listed(once(20_819), once(20_821))),
		event("b", lasting(span(20_819, 20_825))),
		event("c", lasting(span(20_819, 20_826))),
	];
	const entries = domain.runningEntries(events, between(20_821, 20_822));
	deepStrictEqual(
		entries.map((each) => each.event),
		events.slice(2),
	);
});

test("runningEntries needs a day of the range on which the run takes place", () => {
	ok("runningEntries" in domain);
	const closed = [20_825, 20_822];
	const cancelledDays = [20_827, 20_824].map(day);
	const run = lasting(span(20_820, 20_827, closed), { cancelledDays });
	const fair = event("a", run);
	const cases: [first: number, last: number | undefined, count: number][] = [
		[20_822, 20_822, 0],
		[20_822, 20_823, 1],
		[20_823, 20_823, 1],
		[20_824, 20_825, 0],
		[20_824, 20_826, 1],
		[20_824, undefined, 1],
		[20_826, undefined, 1],
		[20_827, 20_830, 0],
		[20_827, undefined, 0],
	];
	for (const [first, last, count] of cases) {
		const range = {
			first: day(first),
			last: last === undefined ? undefined : day(last),
		};
		strictEqual(domain.runningEntries([fair], range).length, count);
	}
});

test("runningEntries names the next day on which a run takes place", () => {
	ok("runningEntries" in domain);
	const cancelledDays = [99_999_996, 99_999_994, 100_000_000].map(day);
	const whole = span(99_999_990, 100_000_000, [99_999_997, 99_999_995]);
	const fair = event("a", lasting(whole, { cancelledDays }));
	const nextDayFrom = (first: number): number[] => {
		const range = { first: day(first), last: undefined };
		const entries = domain.runningEntries([fair], range);
		return entries.map(({ nextDay }) => nextDay);
	};
	deepStrictEqual(nextDayFrom(99_999_993), [99_999_993]);
	deepStrictEqual(nextDayFrom(99_999_994), [99_999_998]);
	deepStrictEqual(nextDayFrom(99_999_996), [99_999_998]);
	deepStrictEqual(nextDayFrom(99_999_999), [99_999_999]);
	deepStrictEqual(nextDayFrom(100_000_000), []);
});

test("runningEntries lists no run that is cancelled or postponed", () => {
	ok("runningEntries" in domain);
	const found = STATUSES.flatMap((status) => {
		const fair = event("a", lasting(span(20_820, 20_827), { status }));
		const entries = domain.runningEntries([fair], between(20_821, 20_822));
		return entries.map((each) => each.status);
	});
	deepStrictEqual(found, ["scheduled", "rescheduled", "movedOnline"]);
});

test("runningEntries names the first and last days on which a run takes place", () => {
	ok("runningEntries" in domain);
	const cancelledDays = [20_820, 20_827, 20_826].map(day);
	const run = lasting(span(20_820, 20_829, [20_828]), { cancelledDays });
	const shut = lasting(span(20_820, 20_829, [20_828]), {
		cancelledDays: [...cancelledDays, day(20_829)],
	});
	const events = [event("a", run), event("b", shut)];
	const entries = domain.runningEntries(events, between(20_822, 20_840));
	deepStrictEqual(
		entries.map(({ firstDay, lastDay }) => [firstDay, lastDay]),
		[
			[20_821, 20_825],
			[20_821, 20_829],
		],
	);
});

test("runningEntries orders by the closing day and then by the ID", () => {
	ok("runningEntries" in domain);
	const cancelledDays = [20_829, 20_830, 20_831].map(day);
	const events = [
		event("a", lasting(span(20_810, 20_830))),
		event("d", lasting(span(20_811, 20_829))),
		event("e", lasting(span(20_812, 20_829))),
		event("c", lasting(span(20_813, 20_829))),
		event("b", lasting(span(20_814, 20_831), { cancelledDays })),
	];
	const entries = domain.runningEntries(events, between(20_820, 20_821));
	deepStrictEqual(
		entries.map((each) => each.event),
		[4, 3, 1, 2, 0].map((place) => events[place]),
	);
});
