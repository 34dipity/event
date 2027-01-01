import { type DayNumber, daysBetween } from "./calendar.ts";
import type { DayRange } from "./schedule.ts";

interface RangeSelector extends DayRange {
	readonly kind: "days";
}

export type DaySelector = RangeSelector;

export function daysOf(selector: DaySelector): readonly DayNumber[] {
	return daysBetween(selector.first, selector.last);
}
