import { type DayEntry, dayEntry, inDayOrder, runEntry } from "./day-entry.ts";
import { openDays } from "./open-day.ts";
import type { DayRange } from "./schedule.ts";
import type { Scheduled } from "./scheduled.ts";
import { isRun } from "./spanned.ts";

function entriesOf<Event extends Scheduled>(event: Event): DayEntry<Event>[] {
	const { schedule } = event;
	if (schedule.kind === "dated") {
		return schedule.occurrences.map((held) => dayEntry(event, held));
	}
	return isRun(schedule)
		? [runEntry(event, schedule)]
		: openDays(schedule).map((held) => dayEntry(event, held));
}

export function dailyEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: DayRange,
): readonly DayEntry<Event>[] {
	return events
		.flatMap(entriesOf)
		.filter(({ day }) => day >= range.first && day <= range.last)
		.sort(inDayOrder);
}
