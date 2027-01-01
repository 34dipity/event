import type { DayNumber } from "./calendar.ts";
import type { EventId } from "./identifier.ts";
import type { MinuteOfDay } from "./minute-of-day.ts";
import { type OpenDay, openDays } from "./open-day.ts";
import { isRun, type Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export interface CalendarEntry {
	readonly identifier: string;
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly start: MinuteOfDay | undefined;
	readonly end: MinuteOfDay | undefined;
	readonly status: Status;
}

function dayEntry(identifier: string, held: OpenDay): CalendarEntry {
	const { day, start, end, status } = held;
	return { identifier, firstDay: day, lastDay: day, start, end, status };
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
	return isRun(schedule)
		? [runEntry(event, schedule)]
		: openDays(schedule).map((held) => {
				const position = held.day - schedule.firstDay + 1;
				return dayEntry(`${event}-day-${position}`, held);
			});
}
