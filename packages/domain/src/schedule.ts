import type { DayNumber } from "./calendar.ts";
import type { Dated } from "./dated.ts";
import type { Hours } from "./hours.ts";
import { MINUTES_IN_A_DAY } from "./minute-of-day.ts";
import type { OpenDay } from "./open-day.ts";
import { hoursOn, statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";

export type Schedule = Dated | Spanned;

export interface DayRange {
	readonly first: DayNumber;
	readonly last: DayNumber;
}

export function meets(schedule: Schedule, range: DayRange): boolean {
	const within = (day: DayNumber, first: number, last: number): boolean =>
		day >= first && day <= last;
	if (schedule.kind === "dated") {
		return schedule.occurrences.some((each) =>
			within(each.day, range.first, range.last),
		);
	}
	const first = Math.max(schedule.firstDay, range.first);
	const last = Math.min(schedule.lastDay, range.last);
	const closed = statedClosures(schedule);
	const shut = closed.filter((day) => within(day, first, last));
	return last - first + 1 > shut.length;
}

const DAYS_THAT_A_POSTPONED_ENTRY_STAYS = 90;

function reachesIntoTheNextDay(hours: Hours): boolean {
	const { start = 0, end = 0, lastEntry = 0 } = hours;
	return (
		start >= MINUTES_IN_A_DAY ||
		lastEntry >= MINUTES_IN_A_DAY ||
		end > MINUTES_IN_A_DAY
	);
}

export function isOver(entry: OpenDay, today: DayNumber): boolean {
	const { day, status } = entry;
	const last = reachesIntoTheNextDay(entry) ? day + 1 : day;
	return status === "postponed"
		? today - last >= DAYS_THAT_A_POSTPONED_ENTRY_STAYS
		: last < today;
}

export function hasEnded(schedule: Schedule, today: DayNumber): boolean {
	if (schedule.kind === "dated") {
		return schedule.occurrences.every((each) => isOver(each, today));
	}
	const { lastDay: day, status } = schedule;
	const { start, end, lastEntry } = hoursOn(schedule, day);
	return isOver({ day, start, end, lastEntry, status }, today);
}
