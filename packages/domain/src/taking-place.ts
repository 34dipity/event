import { type DayNumber, dayAfter } from "./calendar.ts";
import { statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export function takesPlace(status: Status): boolean {
	return status !== "cancelled" && status !== "postponed";
}

export function daysOffFrom(run: Spanned, first: DayNumber): number {
	const off = [...statedClosures(run), ...run.cancelledDays]
		.filter((day) => day >= first)
		.sort((left, right) => left - right);
	return off.filter((day, place) => day === first + place).length;
}

export function openingDay(run: Spanned): DayNumber {
	return dayAfter(run.firstDay, daysOffFrom(run, run.firstDay));
}
