import type { DayNumber } from "./calendar.ts";
import { MINUTES_IN_A_DAY, type MinuteOfDay } from "./minute-of-day.ts";
import type { OpenDay } from "./open-day.ts";
import type { DayRange } from "./schedule.ts";
import { inIdOrder, type Scheduled } from "./scheduled.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";
import { closingDay, openingDay, takesPlace } from "./taking-place.ts";

interface SingleShow {
	readonly rank: MinuteOfDay | "unstated";
	readonly end: MinuteOfDay | undefined;
	readonly lastDay: undefined;
}

interface JoinedDays {
	readonly rank: "run";
	readonly end: undefined;
	readonly lastDay: DayNumber;
}

interface ListedDay<Event extends Scheduled> {
	readonly day: DayNumber;
	readonly status: Status;
	readonly event: Event;
}

export type DayEntry<Event extends Scheduled> = ListedDay<Event> &
	(SingleShow | JoinedDays);

export type StartRank = (SingleShow | JoinedDays)["rank"];

export function dayEntry<Event extends Scheduled>(
	event: Event,
	held: OpenDay,
): DayEntry<Event> {
	const { day, start, end, status } = held;
	const rank = start ?? "unstated";
	return { day, rank, end, lastDay: undefined, status, event };
}

export function joinedEntry<Event extends Scheduled>(
	event: Event,
	status: Status,
	{ first: day, last: lastDay }: DayRange,
): DayEntry<Event> {
	return { day, rank: "run", end: undefined, lastDay, status, event };
}

export function runEntry<Event extends Scheduled>(
	event: Event,
	run: Spanned,
): DayEntry<Event> {
	const { status } = run;
	const first = takesPlace(status) ? openingDay(run) : run.firstDay;
	const last = takesPlace(status) ? closingDay(run) : run.lastDay;
	return joinedEntry(event, status, { first, last });
}

function placeInDay(rank: StartRank): number {
	if (rank === "run") {
		return 3 * MINUTES_IN_A_DAY;
	}
	return rank === "unstated" ? 2 * MINUTES_IN_A_DAY : rank;
}

export function inDayOrder(
	left: DayEntry<Scheduled>,
	right: DayEntry<Scheduled>,
): number {
	return (
		left.day - right.day ||
		placeInDay(left.rank) - placeInDay(right.rank) ||
		inIdOrder(left.event, right.event)
	);
}
