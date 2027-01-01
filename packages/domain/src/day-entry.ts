import type { DayNumber } from "./calendar.ts";
import { MINUTES_IN_A_DAY, type MinuteOfDay } from "./minute-of-day.ts";
import type { OpenDay } from "./open-day.ts";
import type { Scheduled } from "./scheduled.ts";
import type { Status } from "./status.ts";

export type StartRank = MinuteOfDay | "unstated";

export interface DayEntry<Event extends Scheduled> {
	readonly day: DayNumber;
	readonly rank: StartRank;
	readonly end: MinuteOfDay | undefined;
	readonly lastDay: DayNumber | undefined;
	readonly status: Status;
	readonly event: Event;
}

export function dayEntry<Event extends Scheduled>(
	event: Event,
	held: OpenDay,
): DayEntry<Event> {
	const { day, start, end, status } = held;
	const rank = start ?? "unstated";
	return { day, rank, end, lastDay: undefined, status, event };
}

function placeInDay(rank: StartRank): number {
	return rank === "unstated" ? 2 * MINUTES_IN_A_DAY : rank;
}

function inIdOrder(left: Scheduled, right: Scheduled): number {
	return left.id < right.id ? -1 : 1;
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
