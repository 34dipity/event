import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { array, assert, constantFrom, nat, property } from "fast-check";
import * as domain from "../src/index.ts";
import { weekdayOn } from "./days.ts";
import { accepted, between, day } from "./schedule-values.ts";

type Days = readonly domain.DayNumber[];

function movedDays(weekday: domain.Weekday, days: Days, holidays: Days): Days {
	const named = days.filter((value) => weekdayOn(value) === weekday);
	const working = days.filter(
		(value) =>
			!["saturday", "sunday"].includes(weekdayOn(value)) &&
			!holidays.includes(value),
	);
	const moved = named
		.filter((value) => holidays.includes(value))
		.map((holiday) => working.find((value) => value > holiday));
	return days.filter(
		(value) =>
			moved.includes(value) ||
			(named.includes(value) && !holidays.includes(value)),
	);
}

test("selectDays moves each holiday to the first working day of a list", async () => {
	ok("selectDays" in domain);
	const weekdays = constantFrom(...[4, 5, 6, 7, 8, 9, 10].map(weekdayOn));
	const turns = array(nat(9), { minLength: 1, maxLength: 100, size: "max" });
	const check = (
		weekday: domain.Weekday,
		changes: number[],
		share: number,
		late: number,
		early: number,
	): void => {
		const last = changes.length;
		const days = [0, ...changes].map((_, index) => day(index));
		const holidays = days.filter((value) => (changes[value - 1] ?? 9) < share);
		const stated = { ...between(-early, last), days: holidays };
		const table = accepted(domain.publicHolidays(stated));
		const period = between(Math.min(late + 1, last), last);
		const rule = { kind: "weekday", weekday, onHoliday: "moved" } as const;
		const rules = [{ ...rule, ordinalInMonth: undefined }];
		const value = movedDays(weekday, days, holidays).filter(
			(each) => each >= period.first,
		);
		const found = domain.selectDays(rules, period, table);
		deepStrictEqual(found, { ok: true, value });
	};
	await assert(property(weekdays, turns, nat(9), nat(9), nat(99), check));
});
