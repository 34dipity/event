import { type DayNumber, daysBetween } from "./calendar.ts";
import { type DaySelector, daysOf, isWorkingDay } from "./day-selector.ts";
import type { PublicHolidays } from "./public-holidays.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { DayRange } from "./schedule.ts";

export type SelectionRefusal =
	| "last-before-first"
	| "too-long"
	| "range-reversed"
	| "range-outside-period"
	| "holidays-not-stated";

const LONGEST_PERIOD_IN_DAYS = 3660;

const NEEDED = {
	days: "nothing",
	yearly: "nothing",
	kept: "nothing",
	weekend: "nothing",
	firstDay: "nothing",
	lastDay: "nothing",
	skipped: "period",
	workingDay: "period",
	publicHoliday: "period",
	publicHolidayEve: "dayAfter",
	moved: "workingDayBefore",
} as const;

function isStated(
	selector: DaySelector,
	period: DayRange,
	holidays: PublicHolidays,
): boolean {
	const covers = holidays.first <= period.first && period.last <= holidays.last;
	const stated = {
		nothing: true,
		period: covers,
		dayAfter: covers && period.last < holidays.last,
		workingDayBefore:
			covers &&
			daysBetween(holidays.first, period.first).some(
				(day) => day < period.first && isWorkingDay(day, holidays),
			),
	};
	const { kind } = selector;
	return stated[NEEDED[kind === "weekday" ? selector.onHoliday : kind]];
}

function selectionRefusal(
	selectors: readonly DaySelector[],
	period: DayRange,
	holidays: PublicHolidays,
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
	if (!ranges.every(isInside)) {
		return "range-outside-period";
	}
	const stated = selectors.every((each) => isStated(each, period, holidays));
	return stated ? undefined : "holidays-not-stated";
}

export function selectDays(
	selectors: readonly DaySelector[],
	period: DayRange,
	holidays: PublicHolidays,
): Result<readonly DayNumber[], SelectionRefusal> {
	const refusal = selectionRefusal(selectors, period, holidays);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const chosen = new Set(
		selectors.flatMap((selector) => daysOf(selector, period, holidays)),
	);
	const inside = daysBetween(period.first, period.last);
	return accept(inside.filter((day) => chosen.has(day)));
}
