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

interface Notation {
	readonly form: (parts: DayParts) => string;
	readonly statesYears: boolean;
}

function firstParts(day: DayNumber, { statesYears }: Notation): DayParts {
	return statesYears ? dayPartsWithYear(day) : dayParts(day, day);
}

function rangeText({ first, last }: DayRange, notation: Notation): string {
	const { form, statesYears } = notation;
	const opening = form(firstParts(first, notation));
	if (first === last) {
		return opening;
	}
	const closing = dayParts(last, statesYears ? first : last);
	if (last - first > 1) {
		return `${opening}〜${form(closing)}`;
	}
	const month = first === lastDayOfMonth(first) ? closing.month : "";
	return `${opening}・${form({ ...closing, month })}`;
}

function weekdayText(
	{ weekday, exceptions }: DaysDescription["weekdays"][number],
	notation: Notation,
): string {
	const name = weekdayName(weekday);
	const others = exceptions
		.map((day) => withoutWeekday(firstParts(day, notation)))
		.join("、");
	return others === "" ? name : `${name}（${others}を除く）`;
}

const DAYS_WITHOUT_A_REPEATED_DATE = 365;

function textIn(
	form: Notation["form"],
	days: readonly DayNumber[],
	period: DayRange,
): string {
	const length = period.last - period.first + 1;
	const notation = { form, statesYears: length > DAYS_WITHOUT_A_REPEATED_DATE };
	const { weekdays, ranges } = describeDays(days, period);
	return [
		...weekdays.map((each) => weekdayText(each, notation)),
		...ranges.map((each) => rangeText(each, notation)),
	].join("、");
}

export function daysText(days: readonly DayNumber[], period: DayRange): string {
	return textIn(withWeekday, days, period);
}

export function daysTextWithoutWeekdays(
	days: readonly DayNumber[],
	period: DayRange,
): string {
	return textIn(withoutWeekday, days, period);
}
