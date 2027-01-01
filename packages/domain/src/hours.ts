import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import type { MinuteOfDay } from "./minute-of-day.ts";
import { accept, type Result, refuse } from "./result.ts";

export interface Hours {
	readonly start: MinuteOfDay | undefined;
	readonly end: MinuteOfDay | undefined;
	readonly lastEntry: MinuteOfDay | undefined;
}

export type TimeRefusal =
	| "end-without-start"
	| "end-not-after-start"
	| "last-entry-without-start"
	| "last-entry-not-after-start"
	| "last-entry-after-end";

function endRefusal(hours: Hours): TimeRefusal | undefined {
	if (hours.end === undefined) {
		return undefined;
	}
	if (hours.start === undefined) {
		return "end-without-start";
	}
	return hours.end > hours.start ? undefined : "end-not-after-start";
}

function entryRefusal(hours: Hours): TimeRefusal | undefined {
	const { start, end, lastEntry } = hours;
	if (lastEntry === undefined) {
		return undefined;
	}
	if (start === undefined) {
		return "last-entry-without-start";
	}
	if (lastEntry <= start) {
		return "last-entry-not-after-start";
	}
	return lastEntry > (end ?? lastEntry) ? "last-entry-after-end" : undefined;
}

export function timeRefusal(hours: Hours): TimeRefusal | undefined {
	return endRefusal(hours) ?? entryRefusal(hours);
}

export interface DayHoursFields extends Hours {
	readonly day: DayNumber;
}

export type DayHours = Brand<DayHoursFields, "DayHours">;

export function dayHours(
	fields: DayHoursFields,
): Result<DayHours, TimeRefusal> {
	const refusal = timeRefusal(fields);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { day, start, end, lastEntry } = fields;
	const made: DayHours = assume({ day, start, end, lastEntry });
	return accept(made);
}
