import { daysFrom } from "./calendar.ts";
import type { DayHoursFields } from "./hours.ts";
import { hoursOn, lengthOf, statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export interface OpenDay extends DayHoursFields {
	readonly status: Status;
}

export function openDays(span: Spanned): OpenDay[] {
	const closed = statedClosures(span);
	return daysFrom(span.firstDay, lengthOf(span))
		.filter((day) => !closed.includes(day))
		.map((day) => {
			const { start, end, lastEntry } = hoursOn(span, day);
			const cancelled = span.cancelledDays.includes(day);
			const status = cancelled ? "cancelled" : span.status;
			return { day, start, end, lastEntry, status };
		});
}
