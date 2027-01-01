import { type DayNumber, daysBetween } from "./calendar.ts";
import { type DaySelector, daysOf } from "./day-selector.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { DayRange } from "./schedule.ts";

export type SelectionRefusal =
	"last-before-first" | "too-long" | "range-reversed" | "range-outside-period";

const LONGEST_PERIOD_IN_DAYS = 3660;

function selectionRefusal(
	selectors: readonly DaySelector[],
	period: DayRange,
): SelectionRefusal | undefined {
	const length = period.last - period.first + 1;
	if (length < 1) {
		return "last-before-first";
	}
	if (length > LONGEST_PERIOD_IN_DAYS) {
		return "too-long";
	}
	const ranges = selectors.filter((each) => each.kind === "days");
	if (!ranges.every(({ first, last }) => first <= last)) {
		return "range-reversed";
	}
	const isInside = ({ first, last }: DayRange): boolean =>
		first >= period.first && last <= period.last;
	return ranges.every(isInside) ? undefined : "range-outside-period";
}

export function selectDays(
	selectors: readonly DaySelector[],
	period: DayRange,
): Result<readonly DayNumber[], SelectionRefusal> {
	const refusal = selectionRefusal(selectors, period);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const chosen = new Set(
		selectors.flatMap((selector) => daysOf(selector, period)),
	);
	const inside = daysBetween(period.first, period.last);
	return accept(inside.filter((day) => chosen.has(day)));
}
