import type { DayNumber } from "./calendar.ts";
import { MINUTES_IN_A_DAY, type MinuteOfDay } from "./minute-of-day.ts";
import type { Status } from "./status.ts";

export interface Moment {
	readonly day: DayNumber;
	readonly start: MinuteOfDay | undefined;
}

export interface Period {
	readonly firstDay: DayNumber | undefined;
	readonly lastDay: DayNumber | undefined;
}

type Parts = readonly (number | undefined)[];

export type PreviousRefusal = "previous-repeated" | "previous-unchanged";

export function previousRefusal(
	previous: readonly Parts[],
	current: Parts,
): PreviousRefusal | undefined {
	const entries = previous.map((parts) => parts.join());
	if (entries.slice(1).some((entry, at) => entry === entries[at])) {
		return "previous-repeated";
	}
	const unchanged = previous
		.at(-1)
		?.every((part, at) => (part ?? current[at]) === current[at]);
	return unchanged ? "previous-unchanged" : undefined;
}

export function periodProvesAnotherStart(
	earlier: Period,
	current: DayNumber,
): boolean {
	const { firstDay = current, lastDay = current } = earlier;
	return firstDay !== current || lastDay < current;
}

export function momentProvesAnotherStart(
	earlier: Moment,
	current: Moment,
): boolean {
	if (earlier.start === undefined || current.start === undefined) {
		return earlier.day !== current.day;
	}
	const instant = earlier.day * MINUTES_IN_A_DAY + earlier.start;
	return instant !== current.day * MINUTES_IN_A_DAY + current.start;
}

export type StatusRefusal = "rescheduled-without-move" | "scheduled-after-move";

export function statusRefusal(
	status: Status,
	moved: boolean,
): StatusRefusal | undefined {
	if (moved) {
		return status === "scheduled" ? "scheduled-after-move" : undefined;
	}
	return status === "rescheduled" ? "rescheduled-without-move" : undefined;
}
