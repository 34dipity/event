import { ok } from "node:assert/strict";
import * as domain from "@event/domain";

export function known<Value>(value: Value | undefined): Value {
	ok(value !== undefined);
	return value;
}

export function accepted<Value>(made: domain.Result<Value, string>): Value {
	ok(made.ok);
	return made.value;
}

export function keysOf<Key extends string>(
	table: Readonly<Record<Key, unknown>>,
): Key[] {
	const isKey = (name: string): name is Key => Object.hasOwn(table, name);
	return Object.keys(table).filter(isKey);
}

export function on(date: string): domain.DayNumber {
	const { year, month, day } = Temporal.PlainDate.from(date);
	return known(domain.dayOf({ year, month, day }));
}

export function between(first: string, last: string): domain.DayRange {
	return { first: on(first), last: on(last) };
}

export function at(hour: number, minute = 0): domain.MinuteOfDay {
	return known(domain.minuteOfDay(hour, minute));
}

export function hours(
	start?: domain.MinuteOfDay,
	end?: domain.MinuteOfDay,
	lastEntry?: domain.MinuteOfDay,
): domain.Hours {
	return { start, end, lastEntry };
}

export function text(line: string): domain.Line {
	return accepted(domain.line(line));
}

const scheduled: domain.Status = "scheduled";

export function span(
	first: string,
	last: string,
	parts: Partial<domain.Span> = {},
): domain.Spanned {
	const fields = {
		...hours(at(10), at(18)),
		firstDay: on(first),
		lastDay: on(last),
		closedDays: undefined,
		specialHours: [],
		cancelledDays: [],
		status: scheduled,
		previous: [],
	};
	return accepted(domain.spanning({ ...fields, ...parts }));
}

export function occurrence(
	date: string,
	parts: Partial<domain.OccurrenceFields> = {},
): domain.Occurrence {
	const name = `on-${date}-${parts.start ?? "untimed"}`;
	const fields = {
		...hours(),
		key: known(domain.occurrenceKey(name)),
		day: on(date),
		status: scheduled,
		previous: [],
	};
	return accepted(domain.occurrence({ ...fields, ...parts }));
}

export function dated(...occurrences: domain.Occurrence[]): domain.Dated {
	return accepted(domain.dated(occurrences));
}
