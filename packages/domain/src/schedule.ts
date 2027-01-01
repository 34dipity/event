import type { DayNumber } from "./calendar.ts";
import type { Dated } from "./dated.ts";
import { statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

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

function isOver(
	first: DayNumber,
	last: DayNumber,
	status: Status,
	today: DayNumber,
): boolean {
	return status === "postponed"
		? today - first >= DAYS_THAT_A_POSTPONED_ENTRY_STAYS
		: last < today;
}

export function hasEnded(schedule: Schedule, today: DayNumber): boolean {
	return schedule.kind === "dated"
		? schedule.occurrences.every(({ day, status }) =>
				isOver(day, day, status, today),
			)
		: isOver(schedule.firstDay, schedule.lastDay, schedule.status, today);
}
