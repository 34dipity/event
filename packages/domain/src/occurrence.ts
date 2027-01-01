import { assume, type Brand } from "./brand.ts";
import { type DayHoursFields, type TimeRefusal, timeRefusal } from "./hours.ts";
import type { OccurrenceKey } from "./occurrence-key.ts";
import {
	hasMoved,
	type Moment,
	type PreviousRefusal,
	previousRefusal,
} from "./previous.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Status } from "./status.ts";

export interface OccurrenceFields extends DayHoursFields {
	readonly key: OccurrenceKey;
	readonly status: Status;
	readonly previous: readonly Moment[];
}

export type Occurrence = Brand<OccurrenceFields, "Occurrence">;

export type OccurrenceRefusal =
	TimeRefusal | PreviousRefusal | "rescheduled-without-move";

function momentRefusal(
	fields: OccurrenceFields,
): OccurrenceRefusal | undefined {
	const { day, start, status, previous } = fields;
	const moments = previous.map((each) => [each.day, each.start]);
	const current = [day, start];
	const refusal = previousRefusal(moments, current);
	const unmoved = status === "rescheduled" && !hasMoved(moments, current);
	return refusal ?? (unmoved ? "rescheduled-without-move" : undefined);
}

export function occurrence(
	fields: OccurrenceFields,
): Result<Occurrence, OccurrenceRefusal> {
	const refusal = timeRefusal(fields) ?? momentRefusal(fields);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { key, day, start, end, lastEntry, status } = fields;
	const previous = fields.previous.map((each) => {
		return { day: each.day, start: each.start };
	});
	const times = { day, start, end, lastEntry };
	const made: Occurrence = assume({ key, ...times, status, previous });
	return accept(made);
}
