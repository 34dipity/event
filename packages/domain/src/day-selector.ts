import { civilDate, type DayNumber, daysBetween } from "./calendar.ts";
import { isYearlyBetween, type MonthDay } from "./month-day.ts";
import type { PublicHolidays } from "./public-holidays.ts";
import type { DayRange } from "./schedule.ts";
import { fallsOn, type Weekday } from "./weekday.ts";

interface RangeSelector extends DayRange {
	readonly kind: "days";
}

interface YearlySelector {
	readonly kind: "yearly";
	readonly first: MonthDay;
	readonly last: MonthDay;
}

interface WeekdaySelector {
	readonly kind: "weekday";
	readonly weekday: Weekday;
	readonly ordinalInMonth: 1 | 2 | 3 | 4 | 5 | undefined;
	readonly onHoliday: "kept" | "skipped";
}

interface PlainSelector {
	readonly kind:
		| "weekend"
		| "workingDay"
		| "publicHoliday"
		| "publicHolidayEve"
		| "firstDay"
		| "lastDay";
}

export type DaySelector =
	RangeSelector | YearlySelector | WeekdaySelector | PlainSelector;

function isWeekend(day: DayNumber): boolean {
	return fallsOn(day, "saturday") || fallsOn(day, "sunday");
}

function isWorkingDay(day: DayNumber, holidays: PublicHolidays): boolean {
	return !(isWeekend(day) || holidays.days.includes(day));
}

function isNamed(selector: WeekdaySelector, day: DayNumber): boolean {
	const ordinal = Math.ceil(civilDate(day).day / 7);
	const wanted = selector.ordinalInMonth ?? ordinal;
	return fallsOn(day, selector.weekday) && ordinal === wanted;
}

export function daysOf(
	selector: DaySelector,
	period: DayRange,
	holidays: PublicHolidays,
): readonly number[] {
	if (selector.kind === "days") {
		return daysBetween(selector.first, selector.last);
	}
	const inside = daysBetween(period.first, period.last);
	if (selector.kind === "weekday") {
		const named = inside.filter((day) => isNamed(selector, day));
		const held = named.filter((day) => !holidays.days.includes(day));
		return { kept: named, skipped: held }[selector.onHoliday];
	}
	if (selector.kind === "yearly") {
		const { first, last } = selector;
		return inside.filter((day) => isYearlyBetween(civilDate(day), first, last));
	}
	const days: Record<PlainSelector["kind"], readonly number[]> = {
		weekend: inside.filter(isWeekend),
		workingDay: inside.filter((day) => isWorkingDay(day, holidays)),
		publicHoliday: holidays.days,
		publicHolidayEve: holidays.days.map((day) => day - 1),
		firstDay: [period.first],
		lastDay: [period.last],
	};
	return days[selector.kind];
}
