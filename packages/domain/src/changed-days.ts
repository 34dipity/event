import type { DayNumber } from "./calendar.ts";
import { type OpenDay, openDays } from "./open-day.ts";
import { isOver, type Schedule } from "./schedule.ts";
import { hoursOn, statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";
import { takesPlace } from "./taking-place.ts";

function stretchesOf<Day>(
	days: readonly Day[],
	keyOf: (day: Day, rank: number) => unknown,
): Day[][] {
	const keys = days.map(keyOf);
	const starts = keys.flatMap((key, rank) =>
		key === keys[rank - 1] ? [] : [rank],
	);
	return starts.map((start, index) => days.slice(start, starts[index + 1]));
}

function cancelledStretches(span: Spanned): OpenDay[][] {
	const closed = statedClosures(span);
	const stretches = stretchesOf(span.cancelledDays, (day, rank) => {
		const closures = closed.filter((each) => each <= day - 1);
		return day - closures.length - rank;
	});
	return stretches.map((days) =>
		days.map((day) => {
			const { start, end, lastEntry } = hoursOn(span, day);
			return { day, start, end, lastEntry, status: "cancelled" };
		}),
	);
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

function showsLeft(schedule: Schedule, today: DayNumber): readonly OpenDay[] {
	return schedule.kind === "spanned"
		? openDays(schedule)
		: schedule.occurrences.filter(
				(held) => held.status !== "postponed" || !isOver(held, today),
			);
}

export function changedStretches(
	schedule: Schedule,
	today: DayNumber,
): OpenDay[][] {
	if (schedule.kind === "spanned" && takesPlace(schedule.status)) {
		return cancelledStretches(schedule);
	}
	const shows = showsLeft(schedule, today);
	const statuses = new Set(shows.map(({ status }) => status));
	return [...statuses]
		.filter((status) => !takesPlace(status))
		.flatMap((status) => stretchesWith(shows, status));
}
