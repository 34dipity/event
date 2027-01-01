import type { DayRange, Schedule } from "@event/domain";

export function periodOf(schedule: Schedule): DayRange {
	return schedule.kind === "spanned"
		? { first: schedule.firstDay, last: schedule.lastDay }
		: schedule.occurrences
				.map(({ day }) => ({ first: day, last: day }))
				.reduce(({ first }, { last }) => ({ first, last }));
}
