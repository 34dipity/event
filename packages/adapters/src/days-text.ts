import {
	type DayNumber,
	type DayRange,
	describeDays,
	lastDayOfMonth,
} from "@event/domain";
import { dayParts, dayText, withWeekday } from "./day-text.ts";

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

export function daysText(days: readonly DayNumber[], period: DayRange): string {
	return describeDays(days, period).ranges.map(rangeText).join("、");
}
