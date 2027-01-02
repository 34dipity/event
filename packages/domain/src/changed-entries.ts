import { changedStretches } from "./changed-days.ts";
import {
	type DayEntry,
	dayEntry,
	inDayOrder,
	joinedEntry,
	runEntry,
} from "./day-entry.ts";
import type { OpenDay } from "./open-day.ts";
import { type DayRange, hasEnded, isOver, meets } from "./schedule.ts";
import type { Scheduled } from "./scheduled.ts";
import { isRun } from "./spanned.ts";
import { takesPlace } from "./taking-place.ts";

function isListed(
	{ day, status }: Pick<OpenDay, "day" | "status">,
	range: DayRange,
): boolean {
	return day <= range.last && (day >= range.first || status === "postponed");
}

function entriesOver<Event extends Scheduled>(
	event: Event,
	stretch: readonly OpenDay[],
	range: DayRange,
): DayEntry<Event>[] {
	const [opening] = stretch;
	if (opening === undefined) {
		return [];
	}
	const { day: first, status } = opening;
	const { day: last } = stretch.at(-1) ?? opening;
	const listed = stretch.filter((held) => isListed(held, range));
	return first === last
		? listed.map((held) => dayEntry(event, held))
		: listed.slice(0, 1).map(() => joinedEntry(event, status, { first, last }));
}

function changesOf<Event extends Scheduled>(
	event: Event,
	range: DayRange,
): DayEntry<Event>[] {
	const { schedule } = event;
	if (hasEnded(schedule, range.first)) {
		return [];
	}
	const isSpan = schedule.kind === "spanned";
	if (isSpan && isRun(schedule) && !takesPlace(schedule.status)) {
		const entry = runEntry(event, schedule);
		const isShown = meets(schedule, range) || isListed(entry, range);
		return isShown ? [entry] : [];
	}
	const stays = (held: OpenDay): boolean =>
		isSpan || held.status === "cancelled" || !isOver(held, range.first);
	return changedStretches(schedule).flatMap((stretch) =>
		entriesOver(event, stretch.filter(stays), range),
	);
}

export function changedEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: DayRange,
): readonly DayEntry<Event>[] {
	return events.flatMap((event) => changesOf(event, range)).sort(inDayOrder);
}
