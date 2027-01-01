import { type DayNumber, dayAfter } from "./calendar.ts";
import { statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export function takesPlace(status: Status): boolean {
	return status !== "cancelled" && status !== "postponed";
}

export function openingDay(run: Spanned): DayNumber {
	const off = [...statedClosures(run), ...run.cancelledDays].sort(
		(left, right) => left - right,
	);
	const before = off.filter((day, place) => day === run.firstDay + place);
	return dayAfter(run.firstDay, before.length);
}
