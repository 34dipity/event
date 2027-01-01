import { civilDate, type DayNumber, daysBetween } from "./calendar.ts";
import type { DayRange } from "./schedule.ts";
import { fallsOn, type Weekday } from "./weekday.ts";

interface RangeSelector extends DayRange {
	readonly kind: "days";
}

interface WeekdaySelector {
	readonly kind: "weekday";
	readonly weekday: Weekday;
	readonly ordinalInMonth: 1 | 2 | 3 | 4 | 5 | undefined;
}

export type DaySelector = RangeSelector | WeekdaySelector;

function isNamed(selector: WeekdaySelector, day: DayNumber): boolean {
	const ordinal = Math.ceil(civilDate(day).day / 7);
	const wanted = selector.ordinalInMonth ?? ordinal;
	return fallsOn(day, selector.weekday) && ordinal === wanted;
}

export function daysOf(
	selector: DaySelector,
	period: DayRange,
): readonly DayNumber[] {
	if (selector.kind === "days") {
		return daysBetween(selector.first, selector.last);
	}
	const inside = daysBetween(period.first, period.last);
	return inside.filter((day) => isNamed(selector, day));
}
