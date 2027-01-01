import { type DayEntry, dayEntry, inDayOrder } from "./day-entry.ts";
import { openDays } from "./open-day.ts";
import type { DayRange } from "./schedule.ts";
import type { Scheduled } from "./scheduled.ts";

function entriesOf<Event extends Scheduled>(event: Event): DayEntry<Event>[] {
	const { schedule } = event;
	return schedule.kind === "dated"
		? schedule.occurrences.map((held) => dayEntry(event, held))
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
