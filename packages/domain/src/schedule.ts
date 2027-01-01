import { type DayNumber, daysFrom } from "./calendar.ts";
import type { Dated } from "./dated.ts";
import type { DayHoursFields } from "./hours.ts";
import { hoursOn, lengthOf, statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export type Schedule = Dated | Spanned;

export interface OpenDay extends DayHoursFields {
	readonly status: Status;
}

export function openDays(span: Spanned): OpenDay[] {
	const closed = statedClosures(span);
	return daysFrom(span.firstDay, lengthOf(span))
		.filter((day) => !closed.includes(day))
		.map((day) => {
			const { start, end, lastEntry } = hoursOn(span, day);
			return { day, start, end, lastEntry, status: span.status };
		});
}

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

export function hasEnded(schedule: Schedule, today: DayNumber): boolean {
	return schedule.kind === "dated"
		? schedule.occurrences.every((each) => each.day < today)
		: schedule.lastDay < today;
}
