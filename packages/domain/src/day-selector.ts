import { type DayNumber, daysBetween } from "./calendar.ts";
import type { DayRange } from "./schedule.ts";
import { fallsOn, type Weekday } from "./weekday.ts";

interface RangeSelector extends DayRange {
	readonly kind: "days";
}

interface WeekdaySelector {
	readonly kind: "weekday";
	readonly weekday: Weekday;
}

export type DaySelector = RangeSelector | WeekdaySelector;

export function daysOf(
	selector: DaySelector,
	period: DayRange,
): readonly DayNumber[] {
	if (selector.kind === "days") {
		return daysBetween(selector.first, selector.last);
	}
	const inside = daysBetween(period.first, period.last);
	return inside.filter((day) => fallsOn(day, selector.weekday));
}
