import * as domain from "@event/domain";
import { accepted, known } from "./checked.ts";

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
	const fields: domain.OccurrenceFields = {
		key: known(domain.occurrenceKey(`on-${date}`)),
		day: on(date),
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		status: "scheduled",
		previous: [],
		...stated,
	};
	return accepted(domain.occurrence(fields));
}

export function listed(
	...occurrences: readonly domain.Occurrence[]
): domain.Dated {
	return accepted(domain.dated(occurrences));
}
