import {
	type Dated,
	type DayNumber,
	dated,
	type Occurrence,
	type OccurrenceFields,
	occurrence,
	occurrenceKey,
} from "@event/domain";
import { accepted, known } from "./checked.ts";

export function session(
	day: DayNumber,
	stated: Partial<OccurrenceFields>,
): Occurrence {
	const fields: OccurrenceFields = {
		key: known(occurrenceKey(`day-${day}`)),
		day,
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		status: "scheduled",
		previous: [],
		...stated,
	};
	return accepted(occurrence(fields));
}

export function sessions(...list: readonly Occurrence[]): Dated {
	return accepted(dated(list));
}
