import type { DayNumber } from "./calendar.ts";
import { dated } from "./dated.ts";
import { type DayEntry, dayEntry, inDayOrder, runEntry } from "./day-entry.ts";
import type { Occurrence } from "./occurrence.ts";
import { type OpenDay, openDays } from "./open-day.ts";
import { type DayRange, hasEnded, meets } from "./schedule.ts";
import type { Scheduled } from "./scheduled.ts";
import { isRun } from "./spanned.ts";
import { takesPlace } from "./taking-place.ts";

function hasEndedAlone(held: Occurrence, day: DayNumber): boolean {
	const alone = dated([held]);
	return alone.ok && hasEnded(alone.value, day);
}

function isListed(
	{ day, status }: Pick<OpenDay, "day" | "status">,
	range: DayRange,
	isOver: boolean,
): boolean {
	const isAwaited = status === "postponed" && !isOver;
	return day <= range.last && (day >= range.first || isAwaited);
}

function changesOf<Event extends Scheduled>(
	event: Event,
	range: DayRange,
): DayEntry<Event>[] {
	const { schedule } = event;
	if (schedule.kind === "dated") {
		return schedule.occurrences
			.filter(({ status }) => !takesPlace(status))
			.filter((held) => isListed(held, range, hasEndedAlone(held, range.first)))
			.map((held) => dayEntry(event, held));
	}
	const isOver = hasEnded(schedule, range.first);
	if (isRun(schedule)) {
		const entry = runEntry(event, schedule);
		const isShown = meets(schedule, range) || isListed(entry, range, isOver);
		return isShown && !takesPlace(schedule.status) ? [entry] : [];
	}
	return openDays(schedule)
		.filter(({ status }) => !takesPlace(status))
		.filter((held) => isListed(held, range, isOver))
		.map((held) => dayEntry(event, held));
}

export function changedEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: DayRange,
): readonly DayEntry<Event>[] {
	return events.flatMap((event) => changesOf(event, range)).sort(inDayOrder);
}
