import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, day, hours, period, reasonOf, span } from "./schedule-values.ts";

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
