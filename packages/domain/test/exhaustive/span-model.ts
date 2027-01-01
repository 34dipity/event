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

function continues(
	days: readonly domain.DayNumber[],
	begun: readonly domain.DayNumber[],
): boolean {
	const begins = begun.every((each, at) => each === days[at]);
	return begins && days.length > begun.length;
}

export function changeOf(span: domain.Span): domain.PeriodChange | undefined {
	const current = daysOf(span);
	const lists = span.previous.flatMap(({ firstDay, lastDay }) =>
		lastDay === undefined
			? []
			: [daysOf({ firstDay: firstDay ?? span.firstDay, lastDay })],
	);
	const earlier = lists.at(-1) ?? current;
	if (continues(current, earlier)) {
		return "extended";
	}
	return continues(earlier, current) ? "shortened" : undefined;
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
