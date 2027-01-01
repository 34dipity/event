import type { DayNumber } from "./calendar.ts";
import type { OpenRange } from "./requested-days.ts";
import type { Scheduled } from "./scheduled.ts";
import { isRun } from "./spanned.ts";
import { openingDay } from "./taking-place.ts";

export interface RunEntry<Event extends Scheduled> {
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly event: Event;
}

export function runningEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: OpenRange,
): readonly RunEntry<Event>[] {
	return events.flatMap((event) => {
		const { schedule } = event;
		if (schedule.kind === "dated" || !isRun(schedule)) {
			return [];
		}
		const firstDay = openingDay(schedule);
		const { lastDay } = schedule;
		return firstDay < range.first && range.first <= lastDay
			? [{ firstDay, lastDay, event }]
			: [];
	});
}
