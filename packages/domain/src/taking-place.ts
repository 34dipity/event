import { type DayNumber, dayAfter } from "./calendar.ts";
import { statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";

export function openingDay(run: Spanned): DayNumber {
	const off = [...statedClosures(run), ...run.cancelledDays].sort(
		(left, right) => left - right,
	);
	const before = off.filter((day, place) => day === run.firstDay + place);
	return dayAfter(run.firstDay, before.length);
}
