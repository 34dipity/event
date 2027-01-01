import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { dateOf, on } from "./days.ts";
import { between, day } from "./schedule-values.ts";

function table(
	period: domain.DayRange,
	...holidays: number[]
): domain.PublicHolidays {
	const made = domain.publicHolidays({ ...period, days: holidays.map(day) });
	ok(made.ok);
	return made.value;
}

function unstated(): domain.PublicHolidays {
	return table(between(0, 0));
}

function selected(
	selectors: readonly domain.DaySelector[],
	period: domain.DayRange,
	holidays = unstated(),
): readonly number[] {
	const made = domain.selectDays(selectors, period, holidays);
	ok(made.ok);
	return made.value;
}

function days(first: number, last: number): domain.DaySelector {
	return { kind: "days", ...between(first, last) };
}

test("selectDays lists the days of its ranges once and in order", () => {
	ok("selectDays" in domain);
	const ranges = [days(9, 11), days(31, 31), days(10, 12), days(4, 4)];
	deepStrictEqual(selected(ranges, between(4, 31)), [4, 9, 10, 11, 12, 31]);
	deepStrictEqual(selected([], between(4, 4)), []);
});

test("selectDays refuses a period without a day or of more than 3,660 days", () => {
	ok("selectDays" in domain);
	const refused = [
		[between(5, 4), "last-before-first"],
		[between(0, 3660), "too-long"],
	] as const;
	for (const [period, reason] of refused) {
		const made = domain.selectDays([days(9, 8)], period, unstated());
		deepStrictEqual(made, { ok: false, reason });
	}
	deepStrictEqual(selected([], between(0, 3659)), []);
});

test("selectDays refuses a range that is reversed or outside its period", () => {
	ok("selectDays" in domain);
	const refused: [domain.DaySelector[], domain.SelectionRefusal][] = [
		[[days(3, 3), days(9, 8)], "range-reversed"],
		[[days(4, 31), days(3, 4)], "range-outside-period"],
		[[days(31, 32), { kind: "workingDay" }], "range-outside-period"],
	];
	for (const [selectors, reason] of refused) {
		const made = domain.selectDays(selectors, between(4, 31), unstated());
		deepStrictEqual(made, { ok: false, reason });
	}
});

const EVERY = {
	kind: "weekday",
	ordinalInMonth: undefined,
	onHoliday: "kept",
} as const;

test("selectDays lists each weekday of its period", () => {
	ok("selectDays" in domain);
	const listed = [
		["monday", "4 11 18"],
		["tuesday", "5 12 19"],
		["wednesday", "6 13 20"],
		["thursday", "7 14 21"],
		["friday", "8 15 22"],
		["saturday", "9 16 23"],
		["sunday", "10 17"],
	] as const;
	for (const [weekday, expected] of listed) {
		const found = selected([{ ...EVERY, weekday }], between(4, 23));
		strictEqual(found.join(" "), expected);
	}
});

function selectedDates(
	selector: domain.DaySelector,
	first: domain.DayNumber,
	last: domain.DayNumber,
): string {
	return selected([selector], { first, last }).map(dateOf).join(" ");
}

test("selectDays lists the weekdays with one ordinal in their month", () => {
	ok("selectDays" in domain);
	const listed = [
		[1, "thursday", "2027-01-07 2027-02-04"],
		[1, "friday", "2027-01-01 2027-02-05"],
		[2, "thursday", "2027-01-14 2027-02-11"],
		[2, "friday", "2027-01-08 2027-02-12"],
		[3, "thursday", "2027-01-21 2027-02-18"],
		[3, "friday", "2027-01-15 2027-02-19"],
		[4, "thursday", "2027-01-28 2027-02-25"],
		[4, "friday", "2027-01-22 2027-02-26"],
		[5, "thursday", ""],
		[5, "friday", "2027-01-29"],
	] as const;
	for (const [ordinalInMonth, weekday, expected] of listed) {
		const rule = { ...EVERY, weekday, ordinalInMonth };
		const found = selectedDates(rule, on(2027, 1, 1), on(2027, 2, 28));
		strictEqual(found, expected);
	}
});

test("selectDays lists the dates between two dates of every year", () => {
	ok("selectDays" in domain);
	const yearly = (from: [number, number], to: [number, number]) => {
		const [first, last] = [domain.monthDay(...from), domain.monthDay(...to)];
		ok(first !== undefined && last !== undefined);
		return { kind: "yearly", first, last } as const;
	};
	const listed = [
		[yearly([12, 31], [1, 2]), "2027-12-31 2028-01-01 2028-01-02"],
		[yearly([2, 28], [2, 29]), "2027-02-28 2028-02-28 2028-02-29"],
		[yearly([2, 2], [2, 2]), "2027-02-02 2028-02-02"],
	] as const;
	for (const [selector, expected] of listed) {
		const found = selectedDates(selector, on(2027, 1, 3), on(2028, 12, 30));
		strictEqual(found, expected);
	}
	const around = [on(2028, 2, 28), on(2028, 3, 3)] as const;
	const almost = selectedDates(yearly([3, 2], [2, 29]), ...around);
	strictEqual(almost, "2028-02-28 2028-02-29 2028-03-02 2028-03-03");
	const whole = selectedDates(yearly([3, 2], [3, 1]), ...around);
	strictEqual(whole, "2028-02-28 2028-02-29 2028-03-01 2028-03-02 2028-03-03");
});

test("selectDays lists weekends, working days, holidays, and both ends", () => {
	ok("selectDays" in domain);
	const stated = table(between(0, 31), 4, 8, 11, 18);
	const listed = [
		["weekend", "9 10 16 17"],
		["workingDay", "5 6 7 12 13 14 15"],
		["publicHoliday", "4 8 11"],
		["publicHolidayEve", "7 10 17"],
		["firstDay", "4"],
		["lastDay", "17"],
	] as const;
	for (const [kind, expected] of listed) {
		const found = selected([{ kind }], between(4, 17), stated);
		strictEqual(found.join(" "), expected);
	}
});

test("selectDays skips a weekday on a holiday or moves it to a working day", () => {
	ok("selectDays" in domain);
	const closures: [
		domain.Weekday,
		domain.DayRange,
		number[],
		string,
		string,
	][] = [
		["monday", between(4, 25), [11], "4 18 25", "4 12 18 25"],
		["monday", between(4, 24), [11, 12], "4 18", "4 13 18"],
		["monday", between(5, 17), [4], "11", "5 11"],
		["monday", between(5, 17), [4, 5, 6], "11", "7 11"],
		["monday", between(4, 11), [11], "4", "4"],
		["friday", between(4, 21), [8], "15", "11 15"],
		["friday", between(4, 21), [8, 11], "15", "12 15"],
		["sunday", between(4, 17), [10], "17", "11 17"],
		["monday", between(4, 17), [12], "4 11", "4 11"],
	];
	for (const [weekday, period, holidays, skipped, moved] of closures) {
		const stated = table(between(0, 31), ...holidays);
		const found = (["skipped", "moved"] as const).map((onHoliday) =>
			selected([{ ...EVERY, weekday, onHoliday }], period, stated).join(" "),
		);
		deepStrictEqual(found, [skipped, moved]);
	}
});

test("selectDays refuses a table that leaves a needed day open", () => {
	ok("selectDays" in domain);
	const monday = { ...EVERY, weekday: "monday" } as const;
	const exact = table(between(11, 17));
	const short = [table(between(12, 17)), table(between(11, 16))];
	const open: [
		domain.DaySelector,
		domain.PublicHolidays[],
		domain.PublicHolidays[],
	][] = [
		[{ kind: "workingDay" }, [exact], short],
		[{ kind: "publicHoliday" }, [exact], short],
		[{ ...monday, onHoliday: "skipped" }, [exact], short],
		[
			{ kind: "publicHolidayEve" },
			[table(between(11, 18))],
			[exact, table(between(12, 18))],
		],
		[
			{ ...monday, onHoliday: "moved" },
			[table(between(8, 17)), table(between(7, 17), 8)],
			[
				exact,
				table(between(9, 17)),
				table(between(8, 16)),
				table(between(8, 17), 8),
			],
		],
	];
	for (const [selector, enough, missing] of open) {
		const rules = [{ kind: "weekend" } as const, selector];
		for (const holidays of enough) {
			ok(domain.selectDays(rules, between(11, 17), holidays).ok);
		}
		for (const holidays of missing) {
			const made = domain.selectDays(rules, between(11, 17), holidays);
			deepStrictEqual(made, { ok: false, reason: "holidays-not-stated" });
		}
	}
});
