import { assume, type Brand } from "./brand.ts";
import { type DayHoursFields, type TimeRefusal, timeRefusal } from "./hours.ts";
import type { OccurrenceKey } from "./occurrence-key.ts";
import {
	type Moment,
	momentProvesAnotherStart,
	type PreviousRefusal,
	previousRefusal,
	type StatusRefusal,
	statusRefusal,
} from "./previous.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Status } from "./status.ts";

export interface OccurrenceFields extends DayHoursFields {
	readonly key: OccurrenceKey;
	readonly status: Status;
	readonly previous: readonly Moment[];
}

export type Occurrence = Brand<OccurrenceFields, "Occurrence">;

export type OccurrenceRefusal = TimeRefusal | PreviousRefusal | StatusRefusal;

function momentRefusal(
	fields: OccurrenceFields,
): OccurrenceRefusal | undefined {
	const { day, start, status, previous } = fields;
	const moments = previous.map((each) => [each.day, each.start]);
	const moved = previous.some((each) => momentProvesAnotherStart(each, fields));
	return previousRefusal(moments, [day, start]) ?? statusRefusal(status, moved);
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
