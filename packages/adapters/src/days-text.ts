import {
	type DayNumber,
	type DayRange,
	type DaysDescription,
	describeDays,
	lastDayOfMonth,
} from "@event/domain";
import {
	type DayParts,
	dayParts,
	dayPartsWithYear,
	withoutWeekday,
	withWeekday,
} from "./day-text.ts";
import { weekdayName } from "./weekday-text.ts";

function firstParts(day: DayNumber, statesYears: boolean): DayParts {
	return statesYears ? dayPartsWithYear(day) : dayParts(day, day);
}

function rangeText({ first, last }: DayRange, statesYears: boolean): string {
	const opening = withWeekday(firstParts(first, statesYears));
	if (first === last) {
		return opening;
	}
	const closing = dayParts(last, statesYears ? first : last);
	if (last - first > 1) {
		return `${opening}〜${withWeekday(closing)}`;
	}
	const month = first === lastDayOfMonth(first) ? closing.month : "";
	return `${opening}・${withWeekday({ ...closing, month })}`;
}

function weekdayText(
	{ weekday, exceptions }: DaysDescription["weekdays"][number],
	statesYears: boolean,
): string {
	const name = weekdayName(weekday);
	const others = exceptions
		.map((day) => withoutWeekday(firstParts(day, statesYears)))
		.join("、");
	return others === "" ? name : `${name}（${others}を除く）`;
}

const DAYS_WITHOUT_A_REPEATED_DATE = 365;

export function daysText(days: readonly DayNumber[], period: DayRange): string {
	const length = period.last - period.first + 1;
	const statesYears = length > DAYS_WITHOUT_A_REPEATED_DATE;
	const { weekdays, ranges } = describeDays(days, period);
	return [
		...weekdays.map((each) => weekdayText(each, statesYears)),
		...ranges.map((each) => rangeText(each, statesYears)),
	].join("、");
}
