import type { DayNumber } from "./calendar.ts";
import type { DayRange } from "./schedule.ts";

export interface DaysDescription {
	readonly ranges: readonly DayRange[];
}

function neighborhoods(days: readonly DayNumber[]): DayNumber[][] {
	const groups = Map.groupBy(days, (day, index) => day - index);
	return [...groups.values()];
}

function rangeOver(days: readonly DayNumber[]): DayRange[] {
	const [first] = days;
	return first === undefined ? [] : [{ first, last: days.at(-1) ?? first }];
}

export function describeDays(days: readonly DayNumber[]): DaysDescription {
	const held = [...new Set(days)].sort((left, right) => left - right);
	return { ranges: neighborhoods(held).flatMap(rangeOver) };
}
