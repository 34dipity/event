import { type DayNumber, dayAfter, lastDayOfMonth } from "./calendar.ts";

interface NamedDays {
	readonly kind: "upcoming" | "today" | "tomorrow" | "month";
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

function namedRange(kind: NamedDays["kind"], today: DayNumber): OpenRange {
	if (kind === "today") {
		return { first: today, last: today };
	}
	if (kind === "tomorrow") {
		const next = dayAfter(today, 1);
		return { first: next, last: next };
	}
	return {
		first: today,
		last: kind === "month" ? lastDayOfMonth(today) : undefined,
	};
}

export function rangeOf(requested: RequestedDays, today: DayNumber): OpenRange {
	return requested.kind === "days"
		? { first: requested.first, last: requested.last }
		: namedRange(requested.kind, today);
}
