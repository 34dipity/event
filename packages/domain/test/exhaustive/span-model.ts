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

export function keptFrom(span: domain.Span): object {
	const ordered = (days: readonly domain.DayNumber[]): domain.DayNumber[] =>
		daysOf(span).filter((each) => days.includes(each));
	return {
		...span,
		kind: "spanned",
		closedDays: span.closedDays && ordered(span.closedDays),
		cancelledDays: ordered(span.cancelledDays),
		specialHours: daysOf(span).flatMap((each) =>
			span.specialHours.filter((hours) => hours.day === each),
		),
	};
}

export function runs(span: domain.Span): boolean {
	return daysOf(span)[7] !== undefined;
}

export function changeOf(span: domain.Span): domain.PeriodChange | undefined {
	const last = span.previous.flatMap((each) => each.lastDay ?? []).at(-1);
	if (last === undefined || daysOf(span).at(-1) === last) {
		return undefined;
	}
	return daysOf(span).some((each) => each > last) ? "extended" : "shortened";
}

export function entriesOf(
	event: domain.EventId,
	span: domain.Span,
): domain.CalendarEntry[] {
	const { firstDay, lastDay, status } = span;
	if (runs(span)) {
		const untimed = { start: undefined, end: undefined };
		return [{ identifier: event, firstDay, lastDay, ...untimed, status }];
	}
	return openDaysOf(span).map(({ day: on, start, end, status: held }) => ({
		identifier: `${event}-day-${daysOf(span).indexOf(on) + 1}`,
		firstDay: on,
		lastDay: on,
		start,
		end,
		status: held,
	}));
}
