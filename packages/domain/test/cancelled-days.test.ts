import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import {
	at,
	between,
	day,
	hours,
	period,
	reasonOf,
	span,
	spanned,
	unstatedSpan,
} from "./schedule-values.ts";

test("spanning keeps the cancelled days of a span in their order", () => {
	ok("spanning" in domain);
	const cancelledDays = [day(10), day(0), day(9)];
	const made = domain.spanning({ ...span(0, 10), cancelledDays });
	cancelledDays.length = 0;
	ok(made.ok);
	deepStrictEqual(made.value.cancelledDays, [0, 9, 10]);
	const frozen = Object.freeze([day(3), day(2)]);
	const again = domain.spanning({ ...span(0, 10), cancelledDays: frozen });
	ok(again.ok);
	deepStrictEqual(again.value.cancelledDays, [2, 3]);
});

test("spanning refuses a cancelled day outside the span", () => {
	ok("spanning" in domain);
	const wide = span(20_800, 20_807, [20_803]);
	const cases: [string, number[]][] = [
		["accepted", []],
		["accepted", [20_800, 20_807]],
		["cancelled-day-outside-span", [20_799]],
		["cancelled-day-outside-span", [20_801, 20_808]],
	];
	for (const [expected, days] of cases) {
		const made = domain.spanning({ ...wide, cancelledDays: days.map(day) });
		strictEqual(reasonOf(made), expected);
	}
	const outer = { ...wide, cancelledDays: [day(20_808)] };
	const midnight = { start: at(0), end: undefined };
	const shared = { ...outer, ...midnight, specialHours: [hours(20_800, 24)] };
	strictEqual(reasonOf(domain.spanning(shared)), "start-repeated");
	const unstated = domain.spanning({ ...outer, previous: [period()] });
	strictEqual(reasonOf(unstated), "cancelled-day-outside-span");
});

test("spanning refuses a cancelled day that is closed or repeated", () => {
	ok("spanning" in domain);
	const wide = span(20_800, 20_807, [20_803]);
	const cases: [string, number[]][] = [
		["cancelled-day-outside-span", [20_803, 20_808]],
		["cancelled-day-outside-span", [20_808, 20_808]],
		["cancelled-day-closed", [20_803]],
		["cancelled-day-closed", [20_801, 20_803]],
		["cancelled-day-closed", [20_803, 20_803]],
		["cancelled-day-repeated", [20_801, 20_801]],
		["cancelled-day-repeated", [20_801, 20_802, 20_801]],
	];
	for (const [expected, days] of cases) {
		const made = domain.spanning({ ...wide, cancelledDays: days.map(day) });
		strictEqual(reasonOf(made), expected);
	}
	const open = { ...wide, closedDays: undefined, cancelledDays: [day(20_803)] };
	strictEqual(reasonOf(domain.spanning(open)), "accepted");
	const twice = { ...wide, cancelledDays: [day(20_801), day(20_801)] };
	const unstated = domain.spanning({ ...twice, previous: [period()] });
	strictEqual(reasonOf(unstated), "cancelled-day-repeated");
});

test("spanning refuses a span whose open days are all cancelled", () => {
	ok("spanning" in domain);
	const cases: [string, number[], number[]][] = [
		["every-open-day-cancelled", [], [20_800, 20_801, 20_802]],
		["every-open-day-cancelled", [20_801], [20_802, 20_800]],
		["accepted", [], [20_800, 20_802]],
		["accepted", [20_801], [20_800]],
		["accepted", [20_801], [20_802]],
		["cancelled-day-repeated", [], [20_800, 20_801, 20_801]],
		["cancelled-day-closed", [20_801], [20_801, 20_802]],
	];
	for (const [expected, closed, cancelled] of cases) {
		const fields = span(20_800, 20_802, closed);
		const cancelledDays = cancelled.map(day);
		const made = domain.spanning({ ...fields, cancelledDays });
		strictEqual(reasonOf(made), expected);
	}
	const unstated = unstatedSpan(20_800, 20_801);
	const both = { ...unstated, cancelledDays: [day(20_800), day(20_801)] };
	strictEqual(reasonOf(domain.spanning(both)), "every-open-day-cancelled");
	const earlier = domain.spanning({ ...both, previous: [period()] });
	strictEqual(reasonOf(earlier), "every-open-day-cancelled");
});

test("openDays gives a cancelled day the status cancelled", () => {
	ok("openDays" in domain);
	const made = spanned({
		...span(20_800, 20_803, [20_801]),
		cancelledDays: [day(20_802)],
		specialHours: [hours(20_802, 9, 17)],
		status: "movedOnline",
	});
	const usual = { start: at(10), end: at(18), lastEntry: undefined };
	const own = { start: at(9), end: at(17), lastEntry: undefined };
	const days = domain.openDays(made);
	strictEqual(days.length, 3);
	deepStrictEqual(days, [
		{ day: 20_800, ...usual, status: "movedOnline" },
		{ day: 20_802, ...own, status: "cancelled" },
		{ day: 20_803, ...usual, status: "movedOnline" },
	]);
});

test("meets counts a cancelled day of a span", () => {
	ok("meets" in domain);
	const cancelledDays = [day(20_801), day(20_802)];
	const made = spanned({ ...span(20_800, 20_804, [20_803]), cancelledDays });
	strictEqual(domain.meets(made, between(20_801, 20_801)), true);
	strictEqual(domain.meets(made, between(20_802, 20_803)), true);
	strictEqual(domain.meets(made, between(20_803, 20_803)), false);
});
