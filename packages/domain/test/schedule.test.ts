import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
	assert,
	integer,
	oneof,
	option,
	pre,
	property,
	subarray,
	tuple,
} from "fast-check";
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
		[-1, 59],
		[10, 60],
		[10, -1],
		[10.5, 0],
		[10, 0.5],
		[10, 1e-14],
		[23, 59.99999999999999],
		[Number.NaN, 0],
	];
	for (const [hour, minute] of refused) {
		strictEqual(domain.minuteOfDay(hour, minute), undefined);
	}
});

test("minuteOfDay returns a zero without a sign", () => {
	ok("minuteOfDay" in domain);
	strictEqual(domain.minuteOfDay(-0, -0), 0);
	strictEqual(domain.minuteOfDay(-0, 0), 0);
	strictEqual(domain.minuteOfDay(0, -0), 0);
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
const basic = { end: undefined, lastEntry: undefined, status: scheduled };

test("occurrence keeps its day, its times, and its status", () => {
	ok("occurrence" in domain);
	const replaced = { day: day(20_827), start: at(19) };
	const fields: domain.OccurrenceFields = {
		day: day(20_834),
		start: at(19),
		end: at(19, 30),
		lastEntry: undefined,
		status: { kind: "rescheduled", replaced },
	};
	const noted = { ...fields, note: "left out" };
	deepStrictEqual(domain.occurrence(noted), { ok: true, value: fields });
	const untimed = { ...fields, start: undefined, end: undefined };
	deepStrictEqual(domain.occurrence(untimed), { ok: true, value: untimed });
	ok(domain.occurrence({ ...fields, start: at(22), end: at(29) }).ok);
	ok(domain.occurrence({ ...fields, start: at(0), end: at(1) }).ok);
});

test("occurrence refuses an end that is not after its start", () => {
	ok("occurrence" in domain);
	const base = { ...basic, day: day(20_827) };
	const reasons = [
		domain.occurrence({ ...base, start: at(17), end: at(17) }),
		domain.occurrence({ ...base, start: at(17), end: at(10) }),
		domain.occurrence({ ...base, start: undefined, end: at(17) }),
		domain.occurrence({ ...base, start: at(0), end: at(0) }),
		domain.occurrence({ ...base, start: undefined, end: at(0) }),
	].map((result) => (result.ok ? "accepted" : result.reason));
	deepStrictEqual(reasons, [
		"end-not-after-start",
		"end-not-after-start",
		"end-without-start",
		"end-not-after-start",
		"end-without-start",
	]);
});

test("occurrence keeps a last entry time between its start and its end", () => {
	ok("occurrence" in domain);
	const base = { ...basic, day: day(20_827), start: at(10), end: at(18) };
	const fields = { ...base, lastEntry: at(17, 30) };
	deepStrictEqual(domain.occurrence(fields), { ok: true, value: fields });
	ok(domain.occurrence({ ...base, lastEntry: at(18) }).ok);
	ok(domain.occurrence({ ...base, end: undefined, lastEntry: at(17) }).ok);
	ok(domain.occurrence({ ...base, start: at(0), lastEntry: at(17) }).ok);
	const untimed = { ...base, start: undefined, end: undefined };
	const reasons = [
		domain.occurrence({ ...fields, start: undefined, end: undefined }),
		domain.occurrence({ ...base, lastEntry: at(10) }),
		domain.occurrence({ ...base, lastEntry: at(9) }),
		domain.occurrence({ ...base, lastEntry: at(18, 1) }),
		domain.occurrence({ ...fields, start: undefined }),
		domain.occurrence({ ...base, start: at(0), lastEntry: at(0) }),
		domain.occurrence({ ...untimed, lastEntry: at(0) }),
		domain.occurrence({ ...base, end: at(9), lastEntry: at(8) }),
		domain.occurrence({ ...base, end: at(9), lastEntry: at(17) }),
	].map((result) => (result.ok ? "accepted" : result.reason));
	deepStrictEqual(reasons, [
		"last-entry-without-start",
		"last-entry-not-after-start",
		"last-entry-not-after-start",
		"last-entry-after-end",
		"end-without-start",
		"last-entry-not-after-start",
		"last-entry-without-start",
		"end-not-after-start",
		"end-not-after-start",
	]);
});

function held(on: number, start?: domain.MinuteOfDay): domain.Occurrence {
	const made = domain.occurrence({ ...basic, day: day(on), start });
	ok(made.ok);
	return made.value;
}

test("dated orders its occurrences by day and start", () => {
	ok("dated" in domain);
	const late = held(20_828, at(15));
	const early = held(20_828, at(0));
	const untimed = held(20_828);
	const first = held(20_827, at(19));
	const made = domain.dated([late, untimed, first, early]);
	ok(made.ok);
	strictEqual(made.value.kind, "dated");
	deepStrictEqual(made.value.occurrences, [first, untimed, early, late]);
	const night = held(20_827, at(25, 30));
	const turned = domain.dated(Object.freeze([early, untimed, night]));
	ok(turned.ok);
	deepStrictEqual(turned.value.occurrences, [night, untimed, early]);
});

test("dated refuses an empty list and a repeated occurrence", () => {
	ok("dated" in domain);
	const late = held(20_827, at(25, 30));
	const reasons = [
		[],
		[held(20_827, at(11)), held(20_828), held(20_827, at(11))],
		[held(20_827), held(20_827)],
		[held(20_827, at(24)), held(20_828, at(0))],
		[late, held(20_828, at(0, 30)), held(20_828, at(1, 30))],
		[held(20_827), held(20_827, at(11))],
		[held(20_827)],
		[held(20_827, at(11)), held(20_828, at(11))],
		[held(20_827, at(23, 59)), held(20_828)],
	].map((list) => {
		const made = domain.dated(list);
		return made.ok ? "accepted" : made.reason;
	});
	deepStrictEqual(reasons, [
		"no-occurrence",
		"repeated-occurrence",
		"repeated-occurrence",
		"repeated-occurrence",
		"repeated-occurrence",
		"accepted",
		"accepted",
		"accepted",
		"accepted",
	]);
	deepStrictEqual(domain.dated([]), { ok: false, reason: "no-occurrence" });
});

function span(first: number, last: number, closed: number[] = []): domain.Span {
	const times = { ...basic, start: at(10), end: at(18) };
	return {
		firstDay: day(first),
		lastDay: day(last),
		closedDays: closed.map(day),
		specialHours: [],
		...times,
	};
}

function unstatedSpan(first: number, last: number): domain.Span {
	return { ...span(first, last), closedDays: undefined };
}

test("dayHours keeps a day with its own times", () => {
	ok("dayHours" in domain);
	const times = { start: at(9), end: at(17), lastEntry: at(16, 30) };
	const fields: domain.DayHoursFields = { day: day(20_801), ...times };
	const noted = { ...fields, note: "left out" };
	deepStrictEqual(domain.dayHours(noted), { ok: true, value: fields });
	const untimed = { ...fields, start: undefined, end: undefined };
	const unstated = { ...untimed, lastEntry: undefined };
	deepStrictEqual(domain.dayHours(unstated), { ok: true, value: unstated });
	const open = { ...fields, lastEntry: undefined };
	deepStrictEqual(domain.dayHours(open), { ok: true, value: open });
	const late = domain.dayHours({ ...fields, lastEntry: at(17, 1) });
	deepStrictEqual(late, { ok: false, reason: "last-entry-after-end" });
});

test("dayHours and occurrence agree on every combination of times", () => {
	ok("dayHours" in domain);
	const times = [undefined, at(0), at(10), at(17), at(18)];
	const all = times.flatMap((start) =>
		times.flatMap((end) =>
			times.map((lastEntry) => ({ day: day(20_801), start, end, lastEntry })),
		),
	);
	for (const fields of all) {
		const listed = domain.dayHours(fields);
		const one = domain.occurrence({ ...fields, status: scheduled });
		const reason = one.ok ? "accepted" : one.reason;
		strictEqual(listed.ok ? "accepted" : listed.reason, reason);
	}
});

function hours(
	on: number,
	start?: number,
	end?: number,
	lastEntry?: domain.MinuteOfDay,
): domain.DayHours {
	const from = start === undefined ? undefined : at(start);
	const until = end === undefined ? undefined : at(end);
	const fields = { day: day(on), start: from, end: until, lastEntry };
	const made = domain.dayHours(fields);
	ok(made.ok);
	return made.value;
}

test("spanning keeps a span of eight days or more as one run", () => {
	ok("spanning" in domain);
	const made = domain.spanning(span(20_800, 20_807, [20_805, 20_803]));
	const ordered = span(20_800, 20_807, [20_803, 20_805]);
	deepStrictEqual(made, { ok: true, value: { kind: "run", ...ordered } });
	const frozen = Object.freeze([day(20_805), day(20_803)]);
	ok(domain.spanning({ ...span(20_800, 20_807), closedDays: frozen }).ok);
	const early = domain.spanning(span(0, 11, [10, 9]));
	const sorted = span(0, 11, [9, 10]);
	deepStrictEqual(early, { ok: true, value: { kind: "run", ...sorted } });
});

test("spanning copies only the fields of a span into a run", () => {
	ok("spanning" in domain);
	const plain = span(20_800, 20_807);
	const noted = { ...plain, note: "left out" };
	const made = domain.spanning(noted);
	deepStrictEqual(made, { ok: true, value: { kind: "run", ...plain } });
});

test("spanning turns a shorter span into an occurrence for each open day", () => {
	ok("spanning" in domain);
	const made = domain.spanning(span(20_800, 20_806, [20_803]));
	ok(made.ok && made.value.kind === "dated");
	const days = made.value.occurrences.map((each) => each.day);
	deepStrictEqual(days, [20_800, 20_801, 20_802, 20_804, 20_805, 20_806]);
	const open = { ...basic, start: at(10), end: at(18) };
	deepStrictEqual(made.value.occurrences[0], { day: day(20_800), ...open });
});

test("spanning keeps the last entry time of a span", () => {
	ok("spanning" in domain);
	const lastEntry = at(17, 30);
	const run = domain.spanning({ ...span(20_800, 20_807), lastEntry });
	ok(run.ok && run.value.kind === "run");
	strictEqual(run.value.lastEntry, lastEntry);
	const short = domain.spanning({ ...span(20_800, 20_801), lastEntry });
	ok(short.ok && short.value.kind === "dated");
	const entries = short.value.occurrences.map((each) => each.lastEntry);
	deepStrictEqual(entries, [lastEntry, lastEntry]);
	const late = { ...span(20_800, 20_807), lastEntry: at(18, 1) };
	const refused = { ok: false, reason: "last-entry-after-end" };
	deepStrictEqual(domain.spanning(late), refused);
});

test("spanning keeps the days with their own hours in a run", () => {
	ok("spanning" in domain);
	const late = hours(20_805, 10, 20);
	const early = hours(20_801, 9, 17, at(16, 30));
	const specialHours = Object.freeze([late, early]);
	const made = domain.spanning({ ...span(20_800, 20_807), specialHours });
	ok(made.ok && made.value.kind === "run");
	deepStrictEqual(made.value.specialHours, [early, late]);
	const edges = [hours(10, 10, 20), hours(0, 10, 20), hours(9, 10, 20)];
	const wide = domain.spanning({ ...span(0, 10), specialHours: edges });
	ok(wide.ok && wide.value.kind === "run");
	const days = wide.value.specialHours.map((each) => each.day);
	deepStrictEqual(days, [0, 9, 10]);
	const usual = { ...span(20_800, 20_807), lastEntry: at(17) };
	const own = domain.spanning({ ...usual, specialHours: [hours(20_801)] });
	ok(own.ok && own.value.kind === "run");
	deepStrictEqual(own.value.specialHours, [hours(20_801)]);
	strictEqual(domain.meets(own.value, between(20_801, 20_801)), true);
});

test("spanning keeps closures that a page does not state as not stated", () => {
	ok("spanning" in domain);
	const long = unstatedSpan(20_800, 20_807);
	const run = { ok: true, value: { kind: "run", ...long } };
	deepStrictEqual(domain.spanning(long), run);
	const own = { ...long, specialHours: [hours(20_803, 9, 17)] };
	const kept = { ok: true, value: { kind: "run", ...own } };
	deepStrictEqual(domain.spanning(own), kept);
	const short = domain.spanning(unstatedSpan(20_800, 20_802));
	ok(short.ok && short.value.kind === "dated");
	const days = short.value.occurrences.map((each) => each.day);
	deepStrictEqual(days, [20_800, 20_801, 20_802]);
});

test("spanning refuses a span that no schedule can hold", () => {
	ok("spanning" in domain);
	const reasons = [
		span(20_807, 20_800),
		span(20_801, 20_800),
		span(20_800, 20_807, [20_808]),
		span(20_800, 20_807, [20_799]),
		span(20_800, 20_807, [20_803, 20_803]),
		{ ...span(20_800, 20_807), start: undefined },
		span(20_807, 20_800, [20_803]),
		span(20_800, 20_807, [20_808, 20_808]),
		span(20_800, 20_801, [20_800, 20_800]),
		span(20_800, 20_807, [20_803, 20_804, 20_803]),
		unstatedSpan(20_807, 20_800),
		{ ...unstatedSpan(20_800, 20_807), start: undefined },
	].map((each) => {
		const made = domain.spanning(each);
		return made.ok ? "accepted" : made.reason;
	});
	deepStrictEqual(reasons, [
		"last-before-first",
		"last-before-first",
		"closed-day-outside-span",
		"closed-day-outside-span",
		"closed-day-repeated",
		"end-without-start",
		"last-before-first",
		"closed-day-outside-span",
		"closed-day-repeated",
		"closed-day-repeated",
		"last-before-first",
		"end-without-start",
	]);
});

function reasonOf(made: domain.Result<unknown, string>): string {
	return made.ok ? "accepted" : made.reason;
}

test("spanning refuses a span of one day", () => {
	ok("spanning" in domain);
	const cases: [string, domain.Span][] = [
		["last-before-first", span(20_800, 20_799)],
		["single-day", span(20_800, 20_800)],
		["accepted", span(20_800, 20_801)],
		["single-day", span(20_800, 20_800, [20_801])],
	];
	for (const [expected, fields] of cases) {
		strictEqual(reasonOf(domain.spanning(fields)), expected);
	}
});

test("spanning refuses a span of more than 3660 days", () => {
	ok("spanning" in domain);
	const cases: [string, domain.Span][] = [
		["accepted", span(20_800, 24_459)],
		["too-long", span(20_800, 24_460)],
		["too-long", span(20_800, 60_800)],
		["too-long", span(20_800, 24_460, [24_461])],
	];
	for (const [expected, fields] of cases) {
		strictEqual(reasonOf(domain.spanning(fields)), expected);
	}
});

test("spanning refuses a span that is closed on its first or last day", () => {
	ok("spanning" in domain);
	const cases: [string, domain.Span][] = [
		["boundary-day-closed", span(20_800, 20_807, [20_800])],
		["boundary-day-closed", span(20_800, 20_807, [20_803, 20_807])],
		["boundary-day-closed", span(20_800, 20_801, [20_801, 20_800])],
		["accepted", span(20_800, 20_807, [20_801, 20_806])],
		["accepted", span(20_800, 20_802, [20_801])],
		["closed-day-outside-span", span(20_800, 20_807, [20_800, 20_808])],
	];
	for (const [expected, fields] of cases) {
		strictEqual(reasonOf(domain.spanning(fields)), expected);
	}
	const untimed = { ...span(20_800, 20_807, [20_800]), start: undefined };
	strictEqual(reasonOf(domain.spanning(untimed)), "boundary-day-closed");
});

test("spanning gives each day of a shorter span the hours of that day", () => {
	ok("spanning" in domain);
	const eve = { start: at(10), end: at(15), lastEntry: at(14, 30) };
	const specialHours = [hours(20_802, 10, 15, eve.lastEntry), hours(20_801)];
	const short = { ...span(20_800, 20_803), lastEntry: at(17), specialHours };
	const made = domain.spanning(short);
	ok(made.ok && made.value.kind === "dated");
	const usual = { ...basic, start: at(10), end: at(18), lastEntry: at(17) };
	deepStrictEqual(made.value.occurrences, [
		{ day: day(20_800), ...usual },
		{ day: day(20_801), ...basic, start: undefined },
		{ day: day(20_802), ...eve, status: scheduled },
		{ day: day(20_803), ...usual },
	]);
	const every = [hours(20_800, 10, 20), hours(20_801, 9, 17)];
	ok(domain.spanning({ ...span(20_800, 20_801), specialHours: every }).ok);
});

test("openDays lists each open day of a run with its hours and its status", () => {
	ok("openDays" in domain);
	const specialHours = [hours(20_806), hours(20_802, 9, 17, at(16, 30))];
	const shut = span(20_800, 20_807, [20_805, 20_801, 20_804]);
	const made = domain.spanning({ ...shut, lastEntry: at(17), specialHours });
	ok(made.ok && made.value.kind === "run");
	const { status } = basic;
	const usual = { start: at(10), end: at(18), lastEntry: at(17), status };
	const own = { start: at(9), end: at(17), lastEntry: at(16, 30), status };
	const none = { start: undefined, end: undefined, lastEntry: undefined };
	deepStrictEqual(domain.openDays(made.value), [
		{ day: 20_800, ...usual },
		{ day: 20_802, ...own },
		{ day: 20_803, ...usual },
		{ day: 20_806, ...none, status },
		{ day: 20_807, ...usual },
	]);
});

test("spanning refuses a day with its own hours that the span cannot hold", () => {
	ok("spanning" in domain);
	const wide = span(20_800, 20_807, [20_803]);
	const reasons = [
		[hours(20_808, 10, 20)],
		[hours(20_801, 10, 20), hours(20_799, 10, 20)],
		[hours(20_801, 10, 20), hours(20_803, 10, 20)],
		[hours(20_801, 10, 20), hours(20_802, 9, 17), hours(20_801, 11, 19)],
		[hours(20_800, 10, 20), hours(20_807, 10, 20)],
		[hours(20_801)],
		[hours(20_803, 10, 20), hours(20_808, 10, 20)],
		[hours(20_808, 10, 20), hours(20_808, 10, 20)],
		[hours(20_803, 10, 20), hours(20_803, 10, 20)],
	].map((specialHours) => {
		const made = domain.spanning({ ...wide, specialHours });
		return made.ok ? "accepted" : made.reason;
	});
	deepStrictEqual(reasons, [
		"special-day-outside-span",
		"special-day-outside-span",
		"special-day-closed",
		"special-day-repeated",
		"accepted",
		"accepted",
		"special-day-outside-span",
		"special-day-outside-span",
		"special-day-closed",
	]);
	const past = [hours(20_803, 10, 20)];
	const short = { ...span(20_800, 20_802), specialHours: past };
	const refused = { ok: false, reason: "special-day-outside-span" };
	deepStrictEqual(domain.spanning(short), refused);
	const beyond = [hours(20_808, 9, 17)];
	const untimed = { ...wide, start: undefined, specialHours: beyond };
	const first = { ok: false, reason: "end-without-start" };
	deepStrictEqual(domain.spanning(untimed), first);
	const open = unstatedSpan(20_800, 20_807);
	deepStrictEqual(domain.spanning({ ...open, specialHours: beyond }), refused);
	const same = [hours(20_801, 10, 20), hours(20_801, 9, 17)];
	const twice = { ok: false, reason: "special-day-repeated" };
	deepStrictEqual(domain.spanning({ ...open, specialHours: same }), twice);
});

test("spanning refuses days that would share one replaced moment", () => {
	ok("spanning" in domain);
	const replaced = { day: day(20_790), start: at(10) };
	const status: domain.Status = { kind: "rescheduled", replaced };
	const moved = domain.spanning({ ...span(20_800, 20_802), status });
	const reason = moved.ok ? "accepted" : moved.reason;
	strictEqual(reason, "replaced-moment-shared");
	const specialHours = [hours(20_803, 10, 20)];
	const listed = { ...span(20_800, 20_802), specialHours, status };
	const outside = { ok: false, reason: "special-day-outside-span" };
	deepStrictEqual(domain.spanning(listed), outside);
	const same = [hours(20_801, 10, 20), hours(20_801, 9, 17)];
	const twice = { ...span(20_800, 20_802), specialHours: same, status };
	const repeated = { ok: false, reason: "special-day-repeated" };
	deepStrictEqual(domain.spanning(twice), repeated);
	const late = { ...span(20_800, 20_802), start: undefined, status };
	const untimed = { ok: false, reason: "end-without-start" };
	deepStrictEqual(domain.spanning(late), untimed);
	const run = domain.spanning({ ...span(20_800, 20_807), status });
	ok(run.ok && run.value.kind === "run");
	deepStrictEqual(run.value.status, status);
});

test("spanning refuses two open days that start at one instant", () => {
	ok("spanning" in domain);
	const early = { start: at(0), end: undefined };
	const late = { start: at(24), end: undefined };
	const wide = span(20_800, 20_807);
	const shut = span(20_800, 20_807, [20_801]);
	const replaced = { day: day(20_790), start: at(10) };
	const moved: domain.Status = { kind: "rescheduled", replaced };
	const midnight = [hours(20_800, 24)];
	const short = { ...span(20_800, 20_801), ...early, specialHours: midnight };
	const reasons = [
		short,
		{ ...wide, ...early, specialHours: midnight },
		{ ...wide, ...late, specialHours: [hours(20_801, 0)] },
		{ ...wide, specialHours: [hours(20_803, 34), hours(20_804, 10)] },
		{ ...wide, specialHours: [hours(20_803, 34)] },
		{ ...shut, ...early, specialHours: midnight },
		{ ...shut, ...late, specialHours: [hours(20_802, 0)] },
		{ ...wide, ...early, specialHours: [hours(20_807, 24)] },
		{ ...wide, ...late, specialHours: [hours(20_800, 0)] },
		{ ...wide, ...early, specialHours: [...midnight, hours(20_801)] },
		{ ...wide, ...early, specialHours: [...midnight, hours(20_801, 1)] },
		{ ...wide, start: undefined, end: undefined, specialHours: midnight },
		{ ...wide, specialHours: [...midnight, hours(20_802, 0)] },
		{ ...short, status: moved },
		{ ...wide, ...early, specialHours: [...midnight, ...midnight] },
	].map((each) => {
		const made = domain.spanning(each);
		return made.ok ? "accepted" : made.reason;
	});
	deepStrictEqual(reasons, [
		"start-repeated",
		"start-repeated",
		"start-repeated",
		"start-repeated",
		"start-repeated",
		"accepted",
		"accepted",
		"accepted",
		"accepted",
		"accepted",
		"accepted",
		"accepted",
		"accepted",
		"start-repeated",
		"special-day-repeated",
	]);
});

test("a schedule keeps its status when its input changes later", () => {
	ok("spanning" in domain);
	const replaced = { day: day(20_790), start: at(10) };
	const status: domain.Status = { kind: "rescheduled", replaced };
	const kept = structuredClone(status);
	const fields = { ...basic, day: day(20_834), start: at(19), status };
	const one = domain.occurrence(fields);
	const run = domain.spanning({ ...span(20_800, 20_807), status });
	Object.assign(replaced, { day: day(20_000) });
	Object.assign(status, { kind: "cancelled" });
	ok(one.ok);
	deepStrictEqual(one.value.status, kept);
	ok(run.ok && run.value.kind === "run");
	deepStrictEqual(run.value.status, kept);
});

function between(first: number, last: number): domain.DayRange {
	return { first: day(first), last: day(last) };
}

function opens(schedule: domain.Schedule, on: number): boolean {
	if (schedule.kind === "dated") {
		return schedule.occurrences.some((each) => each.day === on);
	}
	const inside = on >= schedule.firstDay && on <= schedule.lastDay;
	const shut = schedule.closedDays ?? [];
	return inside && !shut.some((closed) => closed === on);
}

test("meets skips the closed days of a run and an empty range", () => {
	ok("meets" in domain);
	const run = domain.spanning(span(20_800, 20_810, [20_803, 20_804]));
	ok(run.ok);
	strictEqual(domain.meets(run.value, between(20_803, 20_804)), false);
	strictEqual(domain.meets(run.value, between(20_804, 20_805)), true);
	strictEqual(domain.meets(run.value, between(20_700, 20_800)), true);
	strictEqual(domain.meets(run.value, between(20_811, 20_900)), false);
	strictEqual(domain.meets(run.value, between(20_805, 20_801)), false);
	const night = domain.dated([held(20_827, at(25, 30))]);
	ok(night.ok);
	strictEqual(domain.meets(night.value, between(20_827, 20_827)), true);
	strictEqual(domain.meets(night.value, between(20_828, 20_828)), false);
});

test("meets counts a day whose times are not stated", () => {
	ok("meets" in domain);
	const times = { start: undefined, end: undefined };
	const run = domain.spanning({ ...span(20_800, 20_807), ...times });
	ok(run.ok && run.value.kind === "run");
	strictEqual(domain.meets(run.value, between(20_801, 20_801)), true);
	const plain = domain.dated([held(20_827)]);
	ok(plain.ok);
	strictEqual(domain.meets(plain.value, between(20_827, 20_827)), true);
});

test("meets counts every day of a run whose closures are not stated", () => {
	ok("meets" in domain);
	const run = domain.spanning(unstatedSpan(20_800, 20_810));
	ok(run.ok && run.value.kind === "run");
	strictEqual(domain.meets(run.value, between(20_803, 20_804)), true);
	strictEqual(domain.meets(run.value, between(20_811, 20_900)), false);
});

test("meets agrees with a day-by-day enumeration of the range", async () => {
	ok("meets" in domain);
	const spans = tuple(
		integer({ min: 20_000, max: 20_040 }),
		integer({ min: -3, max: 20 }),
	);
	const offsets = subarray(Array.from({ length: 21 }, (_, index) => index));
	const widths = oneof(
		integer({ min: -1, max: 2 }),
		integer({ min: -2, max: 30 }),
	);
	const ranges = tuple(integer({ min: 0, max: 24 }), widths);
	const closures = option(offsets, { nil: undefined });
	const check = (
		[first, days]: [number, number],
		shut: number[] | undefined,
		[shift, width]: [number, number],
	): void => {
		const closedDays = shut
			?.filter((each) => each > 0 && each < days)
			.map((each) => day(first + each));
		const fields = { ...span(first, first + days), closedDays };
		const made = domain.spanning(fields);
		pre(made.ok);
		const from = first - 2 + (shift % (days + 5));
		let expected = false;
		for (let on = from; on <= from + width; on += 1) {
			expected ||= opens(made.value, on);
		}
		const range = between(from, from + width);
		strictEqual(domain.meets(made.value, range), expected);
	};
	await assert(property(spans, closures, ranges, check), { numRuns: 4000 });
});
