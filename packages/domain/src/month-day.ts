import { assume, type Brand } from "./brand.ts";
import { dayOf } from "./calendar.ts";

interface MonthDayFields {
	readonly month: number;
	readonly day: number;
}

export type MonthDay = Brand<MonthDayFields, "MonthDay">;

const LEAP_YEAR = 2000;

export function monthDay(month: number, day: number): MonthDay | undefined {
	return dayOf({ year: LEAP_YEAR, month, day }) === undefined
		? undefined
		: assume({ month, day });
}

function compareInYear(left: MonthDayFields, right: MonthDayFields): number {
	return left.month - right.month || left.day - right.day;
}

export function isYearlyBetween(
	date: MonthDayFields,
	first: MonthDay,
	last: MonthDay,
): boolean {
	const starts = compareInYear(first, date) <= 0;
	const ends = compareInYear(date, last) <= 0;
	return compareInYear(first, last) <= 0 ? starts && ends : starts || ends;
}
