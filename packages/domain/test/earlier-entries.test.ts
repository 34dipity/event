import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import {
	at,
	basic,
	day,
	hours,
	key,
	moment,
	period,
	reasonOf,
	span,
	spanned,
} from "./schedule-values.ts";

function evening(): domain.OccurrenceFields {
	const now = { ...moment(20_834, 19), key: key("evening") };
	return { ...basic, ...now, status: "cancelled" };
}

test("occurrence keeps its earlier moments in the given order", () => {
	ok("occurrence" in domain);
	const previous = [moment(20_841, 19), moment(20_827), moment(20_855, 10)];
	const noted = previous.map((each) => ({ ...each, note: "left out" }));
	const made = domain.occurrence({ ...evening(), previous: noted });
	deepStrictEqual(made, { ok: true, value: { ...evening(), previous } });
	const none = domain.occurrence(evening());
	deepStrictEqual(none, { ok: true, value: { ...evening(), previous: [] } });
});

test("occurrence refuses two equal neighbors among its earlier moments", () => {
	ok("occurrence" in domain);
	const first = moment(20_827, 19);
	const second = moment(20_828, 19);
	const cases: [string, domain.Moment[]][] = [
		["accepted", [first]],
		["accepted", [first, second]],
		["accepted", [first, second, first]],
		["accepted", [first, moment(20_827, 18), moment(20_827)]],
		["accepted", [moment(20_827), first]],
		["accepted", [moment(1, 1), moment(16, 0)]],
		["previous-repeated", [first, first]],
		["previous-repeated", [first, first, second]],
		["previous-repeated", [second, first, first]],
		["previous-repeated", [moment(20_827), moment(20_827)]],
	];
	for (const [expected, previous] of cases) {
		const made = domain.occurrence({ ...evening(), previous });
		strictEqual(reasonOf(made), expected);
	}
	const late = { ...evening(), end: at(18), previous: [first, first] };
	strictEqual(reasonOf(domain.occurrence(late)), "end-not-after-start");
});

test("occurrence refuses a newest earlier moment that changes nothing", () => {
	ok("occurrence" in domain);
	const same = moment(20_834, 19);
	const cases: [string, domain.Moment[]][] = [
		["previous-unchanged", [same]],
		["previous-unchanged", [moment(20_834)]],
		["previous-unchanged", [moment(20_827, 19), same]],
		["accepted", [moment(20_834, 18)]],
		["accepted", [moment(20_833, 19)]],
		["accepted", [moment(20_835)]],
		["accepted", [same, moment(20_827, 19)]],
		["previous-repeated", [same, same]],
	];
	for (const [expected, previous] of cases) {
		const made = domain.occurrence({ ...evening(), previous });
		strictEqual(reasonOf(made), expected);
	}
	const untimed = { ...evening(), start: undefined };
	const stated = domain.occurrence({ ...untimed, previous: [same] });
	strictEqual(reasonOf(stated), "accepted");
	const unstated = { ...untimed, previous: [moment(20_834)] };
	strictEqual(reasonOf(domain.occurrence(unstated)), "previous-unchanged");
});

test("occurrence refuses the status scheduled after a move", () => {
	ok("occurrence" in domain);
	const statuses: [domain.Status, string, string][] = [
		["scheduled", "accepted", "scheduled-after-move"],
		["cancelled", "accepted", "accepted"],
		["postponed", "accepted", "accepted"],
		["rescheduled", "rescheduled-without-move", "accepted"],
		["movedOnline", "accepted", "accepted"],
	];
	const previous = [moment(20_827, 19)];
	for (const [status, unmoved, moved] of statuses) {
		const first = domain.occurrence({ ...evening(), status });
		strictEqual(reasonOf(first), unmoved);
		const second = domain.occurrence({ ...evening(), status, previous });
		strictEqual(reasonOf(second), moved);
	}
});

test("occurrence judges its earlier moments before its status", () => {
	ok("occurrence" in domain);
	const first = moment(20_827, 19);
	const same = moment(20_834, 19);
	const cases: [string, domain.Status, domain.Moment[]][] = [
		["previous-repeated", "scheduled", [first, first]],
		["previous-unchanged", "scheduled", [first, same]],
		["previous-repeated", "rescheduled", [same, same]],
		["previous-unchanged", "rescheduled", [same]],
	];
	for (const [expected, status, previous] of cases) {
		const made = domain.occurrence({ ...evening(), status, previous });
		strictEqual(reasonOf(made), expected);
	}
});

test("occurrence stays scheduled beside another name of its own instant", () => {
	ok("occurrence" in domain);
	const late = moment(20_833, 25);
	const early = moment(20_834, 1);
	const cases: [string, domain.Moment, domain.Moment[]][] = [
		["accepted", early, [late]],
		["accepted", late, [early]],
		["accepted", early, [late, early, late]],
		["previous-repeated", early, [late, late]],
		["previous-unchanged", early, [late, early]],
		["scheduled-after-move", early, [moment(20_833, 1), late]],
		["scheduled-after-move", moment(20_834), [late]],
	];
	for (const [expected, now, previous] of cases) {
		const fields = { ...basic, ...now, key: key("night"), previous };
		strictEqual(reasonOf(domain.occurrence(fields)), expected);
	}
});

test("occurrence refuses the status rescheduled without another known start", () => {
	ok("occurrence" in domain);
	const timed = moment(20_834, 19);
	const untimed = moment(20_834);
	const late = moment(20_833, 25);
	const early = moment(20_834, 1);
	const cases: [string, domain.Moment, domain.Moment[]][] = [
		["rescheduled-without-move", timed, []],
		["rescheduled-without-move", untimed, []],
		["rescheduled-without-move", untimed, [timed]],
		["rescheduled-without-move", untimed, [moment(20_834, 0), timed]],
		["rescheduled-without-move", untimed, [untimed, timed]],
		["rescheduled-without-move", early, [late]],
		["rescheduled-without-move", late, [early]],
		["rescheduled-without-move", early, [untimed, late]],
		["rescheduled-without-move", moment(1, 0), [moment(0, 24)]],
		["rescheduled-without-move", moment(0, 0), [moment(-1, 24)]],
		["accepted", early, [{ ...late, start: at(25, 1) }]],
		["accepted", early, [moment(20_833, 24)]],
		["accepted", early, [moment(20_833, 1)]],
		["accepted", early, [moment(20_833)]],
		["accepted", untimed, [late]],
		["accepted", untimed, [moment(20_833)]],
		["accepted", untimed, [moment(20_835, 19)]],
		["accepted", untimed, [moment(20_833), moment(20_834, 18), timed]],
		["accepted", untimed, [moment(20_834, 18), moment(20_833), timed]],
		["accepted", timed, [moment(20_834, 18)]],
		["accepted", timed, [moment(20_834, 0)]],
		["accepted", moment(20_834, 0), [timed]],
		["accepted", moment(0, 19), [moment(1, 19)]],
		["accepted", moment(1, 19), [moment(0, 19)]],
	];
	for (const [expected, now, previous] of cases) {
		const fields = { ...evening(), ...now, previous };
		const made = domain.occurrence({ ...fields, status: "rescheduled" });
		strictEqual(reasonOf(made), expected);
	}
});

function week(): domain.Span {
	return { ...span(20_800, 20_806), status: "cancelled" };
}

test("spanning keeps its earlier periods in the given order", () => {
	ok("spanning" in domain);
	const previous = [
		period(20_810, 20_816),
		period(undefined, 20_799),
		period(20_790),
		period(20_795, 20_795),
	];
	const noted = previous.map((each) => ({ ...each, note: "left out" }));
	const made = domain.spanning({ ...week(), previous: noted });
	const value = { kind: "spanned", ...week(), previous };
	deepStrictEqual(made, { ok: true, value });
});

test("spanning refuses an earlier period that states no day", () => {
	ok("spanning" in domain);
	const stated = period(20_790, 20_796);
	const cases: [string, domain.Period[]][] = [
		["previous-unstated", [period()]],
		["previous-unstated", [period(), stated]],
		["previous-unstated", [stated, period()]],
		["accepted", [stated]],
		["accepted", [period(20_790)]],
		["accepted", [period(undefined, 20_790)]],
	];
	for (const [expected, previous] of cases) {
		const made = domain.spanning({ ...week(), previous });
		strictEqual(reasonOf(made), expected);
	}
	const midnight = { start: at(0), end: undefined };
	const shared = { ...week(), ...midnight, specialHours: [hours(20_800, 24)] };
	const both = domain.spanning({ ...shared, previous: [period()] });
	strictEqual(reasonOf(both), "start-repeated");
});

test("spanning refuses an earlier period that ends before it starts", () => {
	ok("spanning" in domain);
	const stated = period(20_790, 20_796);
	const reversed = period(20_796, 20_790);
	const cases: [string, domain.Period[]][] = [
		["previous-reversed", [period(20_791, 20_790)]],
		["previous-reversed", [reversed, stated]],
		["previous-reversed", [stated, reversed]],
		["previous-reversed", [stated, period(20_790), reversed]],
		["previous-reversed", [period(1, 0)]],
		["previous-reversed", [period(0, -1)]],
		["previous-unstated", [reversed, period()]],
		["accepted", [period(20_790, 20_790)]],
		["accepted", [period(20_790, 20_791)]],
		["accepted", [period(undefined, -1)]],
	];
	for (const [expected, previous] of cases) {
		const made = domain.spanning({ ...week(), previous });
		strictEqual(reasonOf(made), expected);
	}
});

test("spanning refuses an earlier period that repeats or changes nothing", () => {
	ok("spanning" in domain);
	const first = period(20_790, 20_796);
	const same = period(20_800, 20_806);
	const reversed = period(20_796, 20_790);
	const cases: [string, domain.Period[]][] = [
		["previous-reversed", [reversed, reversed]],
		["previous-repeated", [first, first]],
		["previous-repeated", [first, first, period(20_790)]],
		["previous-repeated", [period(20_790), first, first]],
		["previous-repeated", [period(20_790), period(20_790)]],
		["previous-repeated", [same, same]],
		["accepted", [first, period(20_791, 20_796), first]],
		["accepted", [first, period(20_790), period(undefined, 20_796)]],
		["accepted", [period(1, 112), period(11, 12)]],
		["previous-unchanged", [same]],
		["previous-unchanged", [period(20_800)]],
		["previous-unchanged", [period(undefined, 20_806)]],
		["previous-unchanged", [first, same]],
		["accepted", [same, first]],
		["accepted", [period(20_800, 20_805)]],
		["accepted", [period(20_799, 20_806)]],
		["accepted", [period(undefined, 20_805)]],
		["accepted", [period(20_801)]],
	];
	for (const [expected, previous] of cases) {
		const made = domain.spanning({ ...week(), previous });
		strictEqual(reasonOf(made), expected);
	}
});

test("spanning refuses the status rescheduled without a moved first day", () => {
	ok("spanning" in domain);
	const moved = period(20_790, 20_796);
	const shorter = period(20_800, 20_805);
	const longer = period(undefined, 20_807);
	const cases: [string, domain.Period[]][] = [
		["rescheduled-without-move", []],
		["rescheduled-without-move", [shorter]],
		["rescheduled-without-move", [longer]],
		["rescheduled-without-move", [period(undefined, 20_800)]],
		["rescheduled-without-move", [period(20_800), shorter]],
		["accepted", [period(undefined, 20_799)]],
		["accepted", [period(undefined, 20_790), shorter]],
		["accepted", [shorter, period(undefined, 20_790)]],
		["previous-unchanged", [period(20_800)]],
		["previous-unchanged", [moved, period(20_800)]],
		["accepted", [moved]],
		["accepted", [period(20_801)]],
		["accepted", [period(20_799, 20_806)]],
		["accepted", [shorter, moved]],
		["accepted", [moved, shorter]],
		["accepted", [shorter, moved, longer, shorter]],
	];
	for (const [expected, previous] of cases) {
		const fields = { ...week(), previous };
		const made = domain.spanning({ ...fields, status: "rescheduled" });
		strictEqual(reasonOf(made), expected);
	}
});

test("spanning judges its earlier periods before its status", () => {
	ok("spanning" in domain);
	const first = period(20_790, 20_796);
	const same = period(20_800, 20_806);
	const cases: [string, domain.Status, domain.Period[]][] = [
		["previous-unstated", "scheduled", [first, period()]],
		["previous-reversed", "scheduled", [first, period(20_796, 20_790)]],
		["previous-repeated", "scheduled", [first, first]],
		["previous-unchanged", "scheduled", [first, same]],
		["previous-unstated", "rescheduled", [period()]],
		["previous-reversed", "rescheduled", [period(20_800, 20_799)]],
		["previous-repeated", "rescheduled", [same, same]],
		["previous-unchanged", "rescheduled", [same]],
	];
	for (const [expected, status, previous] of cases) {
		const made = domain.spanning({ ...week(), status, previous });
		strictEqual(reasonOf(made), expected);
	}
});

test("spanning refuses the status scheduled after a moved first day", () => {
	ok("spanning" in domain);
	const statuses: [domain.Status, string, string][] = [
		["scheduled", "accepted", "scheduled-after-move"],
		["cancelled", "accepted", "accepted"],
		["postponed", "accepted", "accepted"],
		["rescheduled", "rescheduled-without-move", "accepted"],
		["movedOnline", "accepted", "accepted"],
	];
	const extended = period(20_800, 20_805);
	const unmoved = [[extended], [period(undefined, 20_800)]];
	const moved = [
		[period(20_790, 20_796), extended],
		[period(undefined, 20_799), extended],
	];
	for (const [status, first, second] of statuses) {
		for (const previous of unmoved) {
			const made = domain.spanning({ ...week(), status, previous });
			strictEqual(reasonOf(made), first);
		}
		for (const previous of moved) {
			const made = domain.spanning({ ...week(), status, previous });
			strictEqual(reasonOf(made), second);
		}
	}
});

test("periodChange compares the last day with the newest stated one", () => {
	ok("periodChange" in domain);
	const cases: [domain.PeriodChange | undefined, domain.Period[]][] = [
		[undefined, []],
		["extended", [period(20_800, 20_805)]],
		["extended", [period(undefined, 20_805)]],
		["shortened", [period(20_800, 20_807)]],
		["shortened", [period(undefined, 20_807)]],
		[undefined, [period(20_799, 20_806)]],
		[undefined, [period(20_799)]],
		["extended", [period(20_800, 20_805), period(20_799)]],
		["extended", [period(20_800, 20_807), period(20_800, 20_805)]],
		["shortened", [period(20_800, 20_805), period(20_800, 20_807)]],
		[undefined, [period(20_800, 20_805), period(20_799, 20_806)]],
	];
	for (const [expected, previous] of cases) {
		const made = spanned({ ...week(), previous });
		strictEqual(domain.periodChange(made), expected);
	}
	const early = spanned({ ...span(-3, 0), previous: [period(-3, -1)] });
	strictEqual(domain.periodChange(early), "extended");
	const first = spanned({ ...span(-3, 1), previous: [period(-3, 0)] });
	strictEqual(domain.periodChange(first), "extended");
});

test("periodChange names no change when the first day moved too", () => {
	ok("periodChange" in domain);
	const cases: [domain.PeriodChange | undefined, domain.Period[]][] = [
		[undefined, [period(20_790, 20_796)]],
		[undefined, [period(20_810, 20_816)]],
		[undefined, [period(20_799, 20_805)]],
		[undefined, [period(20_799, 20_807)]],
		[undefined, [period(20_801, 20_805)]],
		[undefined, [period(20_801, 20_807)]],
		[undefined, [period(20_790, 20_796), period(20_799)]],
		[undefined, [period(20_800, 20_805), period(20_790, 20_796)]],
		["extended", [period(20_790, 20_796), period(20_800, 20_805)]],
		["shortened", [period(20_790, 20_796), period(20_800, 20_807)]],
		[undefined, [period(undefined, 20_799)]],
		["extended", [period(undefined, 20_800)]],
		[undefined, [period(20_800, 20_805), period(undefined, 20_799)]],
		["extended", [period(undefined, 20_799), period(undefined, 20_805)]],
	];
	for (const [expected, previous] of cases) {
		const made = spanned({ ...week(), previous });
		strictEqual(domain.periodChange(made), expected);
	}
	for (const earlier of [period(0, 8), period(undefined, 0)]) {
		const fields = { ...span(1, 9), previous: [earlier] };
		const moved = spanned({ ...fields, status: "cancelled" });
		strictEqual(domain.periodChange(moved), undefined);
	}
});

test("a schedule keeps its earlier entries when its input changes later", () => {
	ok("spanning" in domain);
	const once = { day: day(20_790), start: at(10) };
	const before = { firstDay: day(20_790), lastDay: day(20_796) };
	const moments = [once];
	const periods = [before];
	const one = domain.occurrence({ ...evening(), previous: moments });
	const all = domain.spanning({ ...week(), previous: periods });
	Object.assign(once, { day: day(20_000) });
	Object.assign(before, { firstDay: day(20_000) });
	moments.length = 0;
	periods.length = 0;
	ok(one.ok && all.ok);
	deepStrictEqual(one.value.previous, [moment(20_790, 10)]);
	deepStrictEqual(all.value.previous, [period(20_790, 20_796)]);
});
