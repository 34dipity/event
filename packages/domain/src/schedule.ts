import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import { accept, type Result, refuse } from "./result.ts";

export type MinuteOfDay = Brand<number, "MinuteOfDay">;

const MINUTES_IN_TWO_DAYS = 2880;

function isMinuteOfDay(value: number): value is MinuteOfDay {
	return Number.isInteger(value) && value >= 0 && value < MINUTES_IN_TWO_DAYS;
}

export function minuteOfDay(
	hour: number,
	minute: number,
): MinuteOfDay | undefined {
	const whole = Number.isInteger(hour) && minute >= 0 && minute < 60;
	const total = hour * 60 + minute;
	return whole && isMinuteOfDay(total) ? total : undefined;
}

export interface Moment {
	readonly day: DayNumber;
	readonly start: MinuteOfDay | undefined;
}

export type Status =
	| { readonly kind: "scheduled" | "cancelled" | "postponed" | "movedOnline" }
	| { readonly kind: "rescheduled"; readonly replaced: Moment };

export interface OccurrenceFields extends Moment {
	readonly end: MinuteOfDay | undefined;
	readonly status: Status;
}

export type Occurrence = Brand<OccurrenceFields, "Occurrence">;

export type TimeRefusal = "end-without-start" | "end-not-after-start";

function timeRefusal(
	start: MinuteOfDay | undefined,
	end: MinuteOfDay | undefined,
): TimeRefusal | undefined {
	if (end === undefined) {
		return undefined;
	}
	if (start === undefined) {
		return "end-without-start";
	}
	return end > start ? undefined : "end-not-after-start";
}

export function occurrence(
	fields: OccurrenceFields,
): Result<Occurrence, TimeRefusal> {
	const refusal = timeRefusal(fields.start, fields.end);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { day, start, end, status } = fields;
	const made: Occurrence = assume({ day, start, end, status });
	return accept(made);
}

interface DatedFields {
	readonly kind: "dated";
	readonly occurrences: readonly Occurrence[];
}

export type Dated = Brand<DatedFields, "Dated">;

export type DatedRefusal = "no-occurrence" | "repeated-occurrence";

function inOrder(left: Occurrence, right: Occurrence): number {
	return left.day - right.day || (left.start ?? -1) - (right.start ?? -1);
}

function repeats(ordered: readonly Occurrence[]): boolean {
	return ordered.some((next, index) => {
		const previous = ordered[index - 1];
		return previous?.day === next.day && previous.start === next.start;
	});
}

function gather(occurrences: readonly Occurrence[]): Dated {
	const fields: DatedFields = { kind: "dated", occurrences };
	return assume(fields);
}

export function dated(
	occurrences: readonly Occurrence[],
): Result<Dated, DatedRefusal> {
	const ordered = [...occurrences].sort(inOrder);
	if (ordered.length === 0) {
		return refuse("no-occurrence");
	}
	if (repeats(ordered)) {
		return refuse("repeated-occurrence");
	}
	return accept(gather(ordered));
}
