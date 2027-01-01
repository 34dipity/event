import type { DayNumber } from "./calendar.ts";

interface NamedDays {
	readonly kind: "upcoming";
}

interface StatedDays {
	readonly kind: "days";
	readonly first: DayNumber;
	readonly last: DayNumber | undefined;
}

export type RequestedDays = NamedDays | StatedDays;

export interface OpenRange {
	readonly first: DayNumber;
	readonly last: DayNumber | undefined;
}

export function rangeOf(requested: RequestedDays, today: DayNumber): OpenRange {
	return requested.kind === "days"
		? { first: requested.first, last: requested.last }
		: { first: today, last: undefined };
}
