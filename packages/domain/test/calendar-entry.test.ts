import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, constantFrom, property, uniqueArray } from "fast-check";
import * as domain from "../src/index.ts";
import {
	at,
	basic,
	day,
	held,
	hours,
	key,
	span,
	spanned,
} from "./schedule-values.ts";

const event = domain.eventId("0123456789ab");

test("calendarEntries names each occurrence by its key", () => {
	ok("calendarEntries" in domain && event !== undefined);
	const late = { ...basic, key: key("day-2"), day: day(20_827), start: at(19) };
	const early = { ...basic, key: key("noon"), day: day(20_827), start: at(12) };
	const night = domain.occurrence({
		...late,
		end: at(21),
		status: "cancelled",
	});
	const noon = domain.occurrence({ ...early, lastEntry: at(13) });
	ok(night.ok && noon.ok);
	const made = domain.dated([night.value, noon.value]);
	ok(made.ok);
	const days = { firstDay: 20_827, lastDay: 20_827 };
	deepStrictEqual(domain.calendarEntries(event, made.value), [
		{
			identifier: "0123456789ab-noon",
			...days,
			start: at(12),
			end: undefined,
			status: "scheduled",
		},
		{
			identifier: "0123456789ab-day-2",
			...days,
			start: at(19),
			end: at(21),
			status: "cancelled",
		},
	]);
});

test("calendarEntries counts the days of a shorter span from its first day", () => {
	ok("calendarEntries" in domain && event !== undefined);
	const made = spanned({
		...span(20_800, 20_806, [20_802, 20_804]),
		cancelledDays: [day(20_805)],
		specialHours: [hours(20_803, 9), hours(20_805)],
		status: "postponed",
	});
	const usual = { start: at(10), end: at(18), status: "postponed" };
	const own = { start: at(9), end: undefined, status: "postponed" };
	const off = { start: undefined, end: undefined, status: "cancelled" };
	const expected = [
		{ identifier: "0123456789ab-day-1", on: 20_800, ...usual },
		{ identifier: "0123456789ab-day-2", on: 20_801, ...usual },
		{ identifier: "0123456789ab-day-4", on: 20_803, ...own },
		{ identifier: "0123456789ab-day-6", on: 20_805, ...off },
		{ identifier: "0123456789ab-day-7", on: 20_806, ...usual },
	].map(({ on, ...rest }) => ({ ...rest, firstDay: on, lastDay: on }));
	const entries = domain.calendarEntries(event, made);
	strictEqual(entries.length, expected.length);
	deepStrictEqual(entries, expected);
});

test("calendarEntries gives a run one entry without a time", () => {
	ok("calendarEntries" in domain && event !== undefined);
	const made = spanned({
		...span(20_800, 20_807, [20_802]),
		cancelledDays: [day(20_805)],
		status: "movedOnline",
	});
	deepStrictEqual(domain.calendarEntries(event, made), [
		{
			identifier: "0123456789ab",
			firstDay: 20_800,
			lastDay: 20_807,
			start: undefined,
			end: undefined,
			status: "movedOnline",
		},
	]);
});

test("calendarEntries never repeats an identifier inside one list", async () => {
	ok("calendarEntries" in domain && event !== undefined);
	const names = ["day-1", "day-2", "day-3", "1", "2", "day", "a-day-1", "a"];
	const check = (chosen: readonly string[]): void => {
		const all = chosen.map((name, on) => held(on, undefined, name));
		const made = domain.dated(all);
		ok(made.ok);
		const entries = domain.calendarEntries(event, made.value);
		const identifiers = new Set(entries.map((each) => each.identifier));
		strictEqual(identifiers.size, chosen.length);
	};
	const lists = uniqueArray(constantFrom(...names), { minLength: 1 });
	await assert(property(lists, check));
});
