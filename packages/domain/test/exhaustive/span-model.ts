import type * as domain from "../../src/index.ts";
import { day } from "../schedule-values.ts";

type Ends = Pick<domain.Span, "firstDay" | "lastDay">;

const CALENDAR = Array.from({ length: 3_700 }, (_, index) => day(index));

export function daysOf({ firstDay, lastDay }: Ends): domain.DayNumber[] {
	return CALENDAR.slice(firstDay, lastDay + 1);
}

export function openDaysOf(span: domain.Span): domain.OpenDay[] {
	const open = daysOf(span).filter((each) => !span.closedDays?.includes(each));
	return open.map((each) => {
		const own = span.specialHours.filter((hours) => hours.day === each);
		const { start, end, lastEntry } = own[0] ?? span;
		const cancelled = span.cancelledDays.includes(each);
		const status = cancelled ? "cancelled" : span.status;
		return { day: each, start, end, lastEntry, status };
	});
}

export function opensIn(
	span: domain.Span,
	{ first, last }: domain.DayRange,
): boolean {
	return openDaysOf(span).some((each) => first <= each.day && each.day <= last);
}

export function endedOn(span: domain.Span, today: domain.DayNumber): boolean {
	return span.status === "postponed"
		? CALENDAR.slice(span.firstDay, today).length >= 90
		: daysOf(span).every((each) => each < today);
}
