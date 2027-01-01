import {
	type DayNumber,
	type DayRange,
	type DaysDescription,
	describeDays,
	lastDayOfMonth,
} from "@event/domain";
import { dayParts, dayText, withoutWeekday, withWeekday } from "./day-text.ts";
import { weekdayName } from "./weekday-text.ts";

function rangeText({ first, last }: DayRange): string {
	const opening = dayText(first, first);
	if (first === last) {
		return opening;
	}
	const closing = dayParts(last, last);
	if (last - first > 1) {
		return `${opening}〜${withWeekday(closing)}`;
	}
	const month = first === lastDayOfMonth(first) ? closing.month : "";
	return `${opening}・${withWeekday({ ...closing, month })}`;
}

function weekdayText({
	weekday,
	exceptions,
}: DaysDescription["weekdays"][number]): string {
	const name = weekdayName(weekday);
	const others = exceptions
		.map((day) => withoutWeekday(dayParts(day, day)))
		.join("、");
	return others === "" ? name : `${name}（${others}を除く）`;
}

export function daysText(days: readonly DayNumber[], period: DayRange): string {
	const { weekdays, ranges } = describeDays(days, period);
	return [...weekdays.map(weekdayText), ...ranges.map(rangeText)].join("、");
}
