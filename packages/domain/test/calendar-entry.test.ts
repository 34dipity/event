import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { at, day, hours, span, spanned } from "./schedule-values.ts";

const event = domain.eventId("0123456789ab");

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
	deepStrictEqual(domain.calendarEntries(event, made), expected);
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
