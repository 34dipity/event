import type { DayNumber } from "./calendar.ts";
import { type OpenDay, openDays } from "./open-day.ts";
import type { Schedule } from "./schedule.ts";
import { takesPlace } from "./taking-place.ts";

export function daysAhead(
	schedule: Schedule,
	today: DayNumber,
): readonly OpenDay[] {
	const isList = schedule.kind === "dated";
	const shows = isList ? schedule.occurrences : openDays(schedule);
	return shows
		.filter(({ day, status }) => day >= today && takesPlace(status))
		.map(({ day, start, end, lastEntry, status }) => {
			return { day, start, end, lastEntry, status };
		});
}
