import { type DayEntry, dayEntry, inDayOrder, runEntry } from "./day-entry.ts";
import { type OpenDay, openDays } from "./open-day.ts";
import { type DayRange, hasEnded, isOver, meets } from "./schedule.ts";
import type { Scheduled } from "./scheduled.ts";
import { hoursOn } from "./span.ts";
import { isRun, type Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";
import { takesPlace } from "./taking-place.ts";

function isListed(
	{ day, status }: Pick<OpenDay, "day" | "status">,
	range: DayRange,
): boolean {
	return day <= range.last && (day >= range.first || status === "postponed");
}

function stretchesWith(shows: readonly OpenDay[], status: Status): OpenDay[][] {
	const others = shows.filter((held) => held.status !== status);
	const shared = new Set(others.map(({ day }) => day));
	const changed = shows
		.map((held, place) => ({ held, place }))
		.filter(({ held }) => held.status === status);
	const stretches = Map.groupBy(changed, ({ held, place }, rank) =>
		shared.has(held.day) ? held : place - rank,
	);
	return [...stretches.values()].map((each) => each.map(({ held }) => held));
}

function changedStretches(shows: readonly OpenDay[]): OpenDay[][] {
	const statuses = new Set(shows.map(({ status }) => status));
	return [...statuses]
		.filter((status) => !takesPlace(status))
		.flatMap((status) => stretchesWith(shows, status));
}

function entriesOver<Event extends Scheduled>(
	event: Event,
	stretch: readonly OpenDay[],
	range: DayRange,
): DayEntry<Event>[] {
	const entries = stretch
		.filter((held) => isListed(held, range))
		.map((held) => dayEntry(event, held));
	const [first] = stretch;
	const lastDay = stretch.at(-1)?.day;
	if (first === undefined || first.day === lastDay) {
		return entries;
	}
	const { day, status } = first;
	return entries.slice(0, 1).map(() => {
		return { day, rank: "run", end: undefined, lastDay, status, event };
	});
}

function cancelledDaysOf(run: Spanned): OpenDay[] {
	return run.cancelledDays.map((day) => {
		const { start, end, lastEntry } = hoursOn(run, day);
		return { day, start, end, lastEntry, status: "cancelled" };
	});
}

function changesOf<Event extends Scheduled>(
	event: Event,
	range: DayRange,
): DayEntry<Event>[] {
	const { schedule } = event;
	if (schedule.kind === "dated") {
		const stays = (held: OpenDay): boolean =>
			held.status === "cancelled" || !isOver(held, range.first);
		return changedStretches(schedule.occurrences).flatMap((stretch) =>
			entriesOver(event, stretch.filter(stays), range),
		);
	}
	if (hasEnded(schedule, range.first)) {
		return [];
	}
	if (isRun(schedule) && !takesPlace(schedule.status)) {
		const entry = runEntry(event, schedule);
		const isShown = meets(schedule, range) || isListed(entry, range);
		return isShown ? [entry] : [];
	}
	const days = isRun(schedule) ? cancelledDaysOf(schedule) : openDays(schedule);
	return days
		.filter(({ status }) => !takesPlace(status))
		.filter((held) => isListed(held, range))
		.map((held) => dayEntry(event, held));
}

export function changedEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: DayRange,
): readonly DayEntry<Event>[] {
	return events.flatMap((event) => changesOf(event, range)).sort(inDayOrder);
}
