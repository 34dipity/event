import * as domain from "@event/domain";
import { accepted, known } from "./checked.ts";

export const STATUSES: readonly domain.Status[] = [
	"scheduled",
	"cancelled",
	"postponed",
	"rescheduled",
	"movedOnline",
];

const EPOCH = Temporal.PlainDate.from("1970-01-01");

export function on(date: string): domain.DayNumber {
	return known(domain.dayNumber(EPOCH.until(date).days));
}

export function dateOf(day: domain.DayNumber): string {
	return EPOCH.add({ days: day }).toString();
}

export function at(hour: number): domain.MinuteOfDay {
	return known(domain.minuteOfDay(hour, 0));
}

export function once(
	date: string,
	stated: Partial<domain.OccurrenceFields> = {},
): domain.Occurrence {
	const key = `on-${date}-${stated.start ?? "unstated"}`;
	const moved = { day: on("2026-11-01"), start: undefined };
	const fields: domain.OccurrenceFields = {
		key: known(domain.occurrenceKey(key)),
		day: on(date),
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		status: "scheduled",
		previous: stated.status === "rescheduled" ? [moved] : [],
		...stated,
	};
	return accepted(domain.occurrence(fields));
}

export function listed(
	...occurrences: readonly domain.Occurrence[]
): domain.Dated {
	return accepted(domain.dated(occurrences));
}

export function spanOf(
	first: string,
	last: string,
	stated: Partial<domain.Span> = {},
): domain.Span {
	const moved = { firstDay: on("2026-11-01"), lastDay: undefined };
	return {
		firstDay: on(first),
		lastDay: on(last),
		closedDays: undefined,
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		specialHours: [],
		cancelledDays: [],
		status: "scheduled",
		previous: stated.status === "rescheduled" ? [moved] : [],
		...stated,
	};
}

export function lasting(
	first: string,
	last: string,
	stated: Partial<domain.Span> = {},
): domain.Spanned {
	return accepted(domain.spanning(spanOf(first, last, stated)));
}

export function everyDay(first: string, last: string): domain.DayNumber[] {
	const start = on(first);
	return Array.from({ length: on(last) - start + 1 }, (_, index) =>
		known(domain.dayNumber(start + index)),
	);
}
