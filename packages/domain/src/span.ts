import type { DayNumber } from "./calendar.ts";
import type { DayHours, Hours } from "./hours.ts";
import type { Period } from "./previous.ts";
import type { Status } from "./status.ts";

export interface Span extends Hours {
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly closedDays: readonly DayNumber[] | undefined;
	readonly specialHours: readonly DayHours[];
	readonly cancelledDays: readonly DayNumber[];
	readonly status: Status;
	readonly previous: readonly Period[];
}

export function lengthOf(span: Span): number {
	return span.lastDay - span.firstDay + 1;
}

export function statedClosures(span: Span): readonly DayNumber[] {
	return span.closedDays ?? [];
}

export function hoursOn(span: Span, day: number): Hours {
	return span.specialHours.find((each) => each.day === day) ?? span;
}
