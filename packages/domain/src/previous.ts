import type { DayNumber } from "./calendar.ts";
import type { MinuteOfDay } from "./minute-of-day.ts";

export interface Moment {
	readonly day: DayNumber;
	readonly start: MinuteOfDay | undefined;
}

export interface Period {
	readonly firstDay: DayNumber | undefined;
	readonly lastDay: DayNumber | undefined;
}

type Parts = readonly (number | undefined)[];

export type PreviousRefusal = "previous-repeated";

export function previousRefusal(
	previous: readonly Parts[],
): PreviousRefusal | undefined {
	const entries = previous.map((parts) => parts.join());
	const repeated = entries.slice(1).some((entry, at) => entry === entries[at]);
	return repeated ? "previous-repeated" : undefined;
}
