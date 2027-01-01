import type { DayNumber } from "./calendar.ts";
import { type TimeRefusal, timeRefusal } from "./hours.ts";
import { MINUTES_IN_A_DAY } from "./minute-of-day.ts";
import { hasMoved, type PreviousRefusal, previousRefusal } from "./previous.ts";
import { hoursOn, lengthOf, type Span, statedClosures } from "./span.ts";

export type SpanRefusal =
	| "last-before-first"
	| "single-day"
	| "too-long"
	| "closed-day-outside-span"
	| "closed-day-repeated"
	| "boundary-day-closed"
	| TimeRefusal
	| "special-day-outside-span"
	| "special-day-closed"
	| "special-day-repeated"
	| "start-repeated"
	| "cancelled-day-outside-span"
	| "cancelled-day-closed"
	| "cancelled-day-repeated"
	| "every-open-day-cancelled"
	| "previous-unstated"
	| "previous-reversed"
	| PreviousRefusal
	| "rescheduled-without-move";

const LONGEST_SPAN_IN_DAYS = 3660;

function lengthRefusal(span: Span): SpanRefusal | undefined {
	const days = lengthOf(span);
	if (days < 1) {
		return "last-before-first";
	}
	if (days === 1) {
		return "single-day";
	}
	return days > LONGEST_SPAN_IN_DAYS ? "too-long" : undefined;
}

function outside(span: Span, day: number): boolean {
	return day < span.firstDay || day > span.lastDay;
}

function repeats(days: readonly DayNumber[]): boolean {
	return new Set(days).size < days.length;
}

function closureRefusal(span: Span): SpanRefusal | undefined {
	const closed = statedClosures(span);
	if (closed.some((day) => outside(span, day))) {
		return "closed-day-outside-span";
	}
	if (repeats(closed)) {
		return "closed-day-repeated";
	}
	const ends = [span.firstDay, span.lastDay];
	const shut = ends.some((day) => closed.includes(day));
	return shut ? "boundary-day-closed" : undefined;
}

function listedRefusal(
	span: Span,
	kind: "special" | "cancelled",
	days: readonly DayNumber[],
): SpanRefusal | undefined {
	if (days.some((day) => outside(span, day))) {
		return `${kind}-day-outside-span`;
	}
	if (days.some((day) => statedClosures(span).includes(day))) {
		return `${kind}-day-closed`;
	}
	return repeats(days) ? `${kind}-day-repeated` : undefined;
}

function opensOn(span: Span, day: number): boolean {
	const closed = statedClosures(span).some((each) => each === day);
	return !(closed || outside(span, day));
}

function startsWithTheNextDay(span: Span, day: number): boolean {
	const next = hoursOn(span, day + 1).start ?? Number.NaN;
	const both = opensOn(span, day) && opensOn(span, day + 1);
	return both && hoursOn(span, day).start === next + MINUTES_IN_A_DAY;
}

function startRefusal(span: Span): SpanRefusal | undefined {
	const shared = span.specialHours.some(
		({ day }) =>
			startsWithTheNextDay(span, day - 1) || startsWithTheNextDay(span, day),
	);
	return shared ? "start-repeated" : undefined;
}

function everyDayRefusal(span: Span): SpanRefusal | undefined {
	const open = lengthOf(span) - statedClosures(span).length;
	const every = span.cancelledDays.length === open;
	return every ? "every-open-day-cancelled" : undefined;
}

function periodRefusal({ previous }: Span): SpanRefusal | undefined {
	if (previous.some((each) => (each.firstDay ?? each.lastDay) === undefined)) {
		return "previous-unstated";
	}
	const reversed = previous.some(
		({ firstDay = -Infinity, lastDay = Infinity }) => lastDay < firstDay,
	);
	return reversed ? "previous-reversed" : undefined;
}

function changeRefusal(span: Span): SpanRefusal | undefined {
	const { firstDay, lastDay, status, previous } = span;
	const periods = previous.map((each) => [each.firstDay, each.lastDay]);
	const firstDays = previous.map((each) => [each.firstDay]);
	const refusal = previousRefusal(periods, [firstDay, lastDay]);
	const unmoved = status === "rescheduled" && !hasMoved(firstDays, [firstDay]);
	return refusal ?? (unmoved ? "rescheduled-without-move" : undefined);
}

export function spanRefusal(span: Span): SpanRefusal | undefined {
	const specialDays = span.specialHours.map((each) => each.day);
	return (
		lengthRefusal(span) ??
		closureRefusal(span) ??
		timeRefusal(span) ??
		listedRefusal(span, "special", specialDays) ??
		startRefusal(span) ??
		listedRefusal(span, "cancelled", span.cancelledDays) ??
		everyDayRefusal(span) ??
		periodRefusal(span) ??
		changeRefusal(span)
	);
}
