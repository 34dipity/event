import { type DayNumber, dayAfter, lastDayOfMonth } from "./calendar.ts";

interface NamedDays {
	readonly kind: "upcoming" | "today" | "tomorrow" | "weekend" | "month";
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

const A_SUNDAY = 3;
const DAYS_IN_A_WEEK = 7;

function weekend(today: DayNumber): OpenRange {
	const since = today - A_SUNDAY;
	const left = Math.ceil(since / DAYS_IN_A_WEEK) * DAYS_IN_A_WEEK - since;
	const first = dayAfter(today, Math.max(left - 1, 0));
	return { first, last: dayAfter(today, left) };
}

function tomorrow(today: DayNumber): OpenRange {
	const next = dayAfter(today, 1);
	return { first: next, last: next };
}

const NAMED_RANGES: Readonly<
	Record<NamedDays["kind"], (today: DayNumber) => OpenRange>
> = {
	upcoming: (today) => ({ first: today, last: undefined }),
	today: (today) => ({ first: today, last: today }),
	tomorrow,
	weekend,
	month: (today) => ({ first: today, last: lastDayOfMonth(today) }),
};

export function rangeOf(requested: RequestedDays, today: DayNumber): OpenRange {
	return requested.kind === "days"
		? { first: requested.first, last: requested.last }
		: NAMED_RANGES[requested.kind](today);
}
