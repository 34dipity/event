import { type DayEntry, dayEntry, inDayOrder } from "./day-entry.ts";
import type { DayRange } from "./schedule.ts";
import type { Scheduled } from "./scheduled.ts";
import { takesPlace } from "./taking-place.ts";

function changesOf<Event extends Scheduled>(
	event: Event,
	range: DayRange,
): DayEntry<Event>[] {
	const { schedule } = event;
	if (schedule.kind === "spanned") {
		return [];
	}
	return schedule.occurrences
		.filter(({ status }) => !takesPlace(status))
		.filter(({ day }) => day >= range.first && day <= range.last)
		.map((held) => dayEntry(event, held));
}

export function changedEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: DayRange,
): readonly DayEntry<Event>[] {
	return events.flatMap((event) => changesOf(event, range)).sort(inDayOrder);
}
