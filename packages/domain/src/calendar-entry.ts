import type { DayNumber } from "./calendar.ts";
import type { EventId } from "./identifier.ts";
import type { MinuteOfDay } from "./minute-of-day.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export interface CalendarEntry {
	readonly identifier: string;
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly start: MinuteOfDay | undefined;
	readonly end: MinuteOfDay | undefined;
	readonly status: Status;
}

function runEntry(identifier: string, run: Spanned): CalendarEntry {
	const { firstDay, lastDay, status } = run;
	const wholeDays = { start: undefined, end: undefined };
	return { identifier, firstDay, lastDay, ...wholeDays, status };
}

export function calendarEntries(
	event: EventId,
	schedule: Spanned,
): CalendarEntry[] {
	return [runEntry(event, schedule)];
}
