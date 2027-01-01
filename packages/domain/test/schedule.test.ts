import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("minuteOfDay counts minutes from midnight into the next morning", () => {
	ok("minuteOfDay" in domain);
	strictEqual(domain.minuteOfDay(0, 0), 0);
	strictEqual(domain.minuteOfDay(23, 59), 1439);
	strictEqual(domain.minuteOfDay(25, 30), 1530);
	strictEqual(domain.minuteOfDay(47, 59), 2879);
});

test("minuteOfDay refuses a time outside two days or a part of a minute", () => {
	ok("minuteOfDay" in domain);
	const refused: [number, number][] = [
		[48, 0],
		[-1, 0],
		[10, 60],
		[10, -1],
		[10.5, 0],
		[10, 0.5],
		[Number.NaN, 0],
	];
	for (const [hour, minute] of refused) {
		strictEqual(domain.minuteOfDay(hour, minute), undefined);
	}
});

function day(value: number): domain.DayNumber {
	const made = domain.dayNumber(value);
	ok(made !== undefined);
	return made;
}

function at(hour: number, minute = 0): domain.MinuteOfDay {
	const made = domain.minuteOfDay(hour, minute);
	ok(made !== undefined);
	return made;
}

const scheduled: domain.Status = { kind: "scheduled" };

test("occurrence keeps its day, its times, and its status", () => {
	ok("occurrence" in domain);
	const replaced = { day: day(20_827), start: at(19) };
	const fields: domain.OccurrenceFields = {
		day: day(20_834),
		start: at(19),
		end: at(19, 30),
		status: { kind: "rescheduled", replaced },
	};
	deepStrictEqual(domain.occurrence(fields), { ok: true, value: fields });
	const untimed = { ...fields, start: undefined, end: undefined };
	deepStrictEqual(domain.occurrence(untimed), { ok: true, value: untimed });
	ok(domain.occurrence({ ...fields, start: at(22), end: at(29) }).ok);
});

test("occurrence refuses an end that is not after its start", () => {
	ok("occurrence" in domain);
	const base = { day: day(20_827), status: scheduled };
	const reasons = [
		domain.occurrence({ ...base, start: at(17), end: at(17) }),
		domain.occurrence({ ...base, start: at(17), end: at(10) }),
		domain.occurrence({ ...base, start: undefined, end: at(17) }),
	].map((result) => (result.ok ? "accepted" : result.reason));
	deepStrictEqual(reasons, [
		"end-not-after-start",
		"end-not-after-start",
		"end-without-start",
	]);
});

function held(on: number, start?: domain.MinuteOfDay): domain.Occurrence {
	const fields = { day: day(on), start, end: undefined, status: scheduled };
	const made = domain.occurrence(fields);
	ok(made.ok);
	return made.value;
}

test("dated orders its occurrences by day and start", () => {
	ok("dated" in domain);
	const late = held(20_828, at(15));
	const early = held(20_828, at(11));
	const untimed = held(20_828);
	const first = held(20_827, at(19));
	const made = domain.dated([late, untimed, first, early]);
	ok(made.ok);
	strictEqual(made.value.kind, "dated");
	deepStrictEqual(made.value.occurrences, [first, untimed, early, late]);
});

test("dated refuses an empty list and a repeated occurrence", () => {
	ok("dated" in domain);
	const reasons = [
		[],
		[held(20_827, at(11)), held(20_828), held(20_827, at(11))],
		[held(20_827), held(20_827)],
		[held(20_827), held(20_827, at(11))],
	].map((list) => {
		const made = domain.dated(list);
		return made.ok ? "accepted" : made.reason;
	});
	deepStrictEqual(reasons, [
		"no-occurrence",
		"repeated-occurrence",
		"repeated-occurrence",
		"accepted",
	]);
});
