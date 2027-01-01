import type { DayNumber } from "./calendar.ts";
import type { TimeRefusal } from "./hours.ts";
import { type Span, statedClosures } from "./span.ts";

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
	| "previous-unstated"
	| "previous-reversed";

export function outside(span: Span, day: number): boolean {
	return day < span.firstDay || day > span.lastDay;
}

export function repeats(days: readonly DayNumber[]): boolean {
	return new Set(days).size < days.length;
}

export function listedRefusal(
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
