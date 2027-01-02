import { type DayNumber, dayAfter } from "./calendar.ts";
import { statedClosures } from "./span.ts";
import type { Spanned } from "./spanned.ts";
import type { Status } from "./status.ts";

export function takesPlace(status: Status): boolean {
	return status !== "cancelled" && status !== "postponed";
}

function daysOff(run: Spanned): DayNumber[] {
	const off = [...statedClosures(run), ...run.cancelledDays];
	return off.sort((left, right) => left - right);
}

export function daysOffFrom(run: Spanned, first: DayNumber): number {
	const off = daysOff(run).filter((day) => day >= first);
	return off.filter((day, place) => day === first + place).length;
}

export function openingDay(run: Spanned): DayNumber {
	return dayAfter(run.firstDay, daysOffFrom(run, run.firstDay));
}

export function closingDay(run: Spanned): DayNumber {
	return daysOff(run).reduceRight(
		(last, day) => (day === last ? dayAfter(last, -1) : last),
		run.lastDay,
	);
}
