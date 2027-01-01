import { type DayNumber, daysBetween } from "./calendar.ts";
import { type DaySelector, daysOf } from "./day-selector.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { DayRange } from "./schedule.ts";

export type SelectionRefusal = "last-before-first" | "too-long";

const LONGEST_PERIOD_IN_DAYS = 3660;

function selectionRefusal(period: DayRange): SelectionRefusal | undefined {
	const length = period.last - period.first + 1;
	if (length < 1) {
		return "last-before-first";
	}
	return length > LONGEST_PERIOD_IN_DAYS ? "too-long" : undefined;
}

export function selectDays(
	selectors: readonly DaySelector[],
	period: DayRange,
): Result<readonly DayNumber[], SelectionRefusal> {
	const refusal = selectionRefusal(period);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const chosen = new Set(selectors.flatMap((selector) => daysOf(selector)));
	const inside = daysBetween(period.first, period.last);
	return accept(inside.filter((day) => chosen.has(day)));
}
