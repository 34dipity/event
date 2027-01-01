import { daysBetween } from "./calendar.ts";
import type { DayHoursFields } from "./hours.ts";
import { hoursOn, statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export interface OpenDay extends DayHoursFields {
	readonly status: Status;
}

export function openDays(span: Spanned): OpenDay[] {
	const closed = statedClosures(span);
	return daysBetween(span.firstDay, span.lastDay)
		.filter((day) => !closed.includes(day))
		.map((day) => {
			const { start, end, lastEntry } = hoursOn(span, day);
			const cancelled = span.cancelledDays.includes(day);
			const status = cancelled ? "cancelled" : span.status;
			return { day, start, end, lastEntry, status };
		});
}
