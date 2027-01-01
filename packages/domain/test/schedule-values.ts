import { ok } from "node:assert/strict";
import * as domain from "../src/index.ts";

export const STATUSES: readonly domain.Status[] = [
	"scheduled",
	"cancelled",
	"postponed",
	"rescheduled",
	"movedOnline",
];

export function reasonOf(made: domain.Result<unknown, string>): string {
	return made.ok ? "accepted" : made.reason;
}

export function accepted<Value>(made: domain.Result<Value, string>): Value {
	ok(made.ok);
	return made.value;
}

export function known<Value>(value: Value | undefined): Value {
	ok(value !== undefined);
	return value;
}

export function day(value: number): domain.DayNumber {
	return known(domain.dayNumber(value));
}

export function at(hour: number, minute = 0): domain.MinuteOfDay {
	return known(domain.minuteOfDay(hour, minute));
}

export function key(text: string): domain.OccurrenceKey {
	return known(domain.occurrenceKey(text));
}

export function moment(on: number, hour?: number): domain.Moment {
	return { day: day(on), start: hour === undefined ? undefined : at(hour) };
}

export function period(first?: number, last?: number): domain.Period {
	return {
		firstDay: first === undefined ? undefined : day(first),
		lastDay: last === undefined ? undefined : day(last),
	};
}

export function earlierEntriesFor<Entry>(
	status: domain.Status,
	moved: Entry,
): Entry[] {
	return status === "scheduled" ? [] : [moved];
}

const scheduled: domain.Status = "scheduled";

export const basic = {
	end: undefined,
	lastEntry: undefined,
	status: scheduled,
	previous: [],
};

export function held(
	on: number,
	start?: domain.MinuteOfDay,
	name = `${on}-${start ?? "untimed"}`,
): domain.Occurrence {
	const fields = { ...basic, key: key(name), day: day(on), start };
	return accepted(domain.occurrence(fields));
}

export function hours(
	on: number,
	start?: number,
	end?: number,
	lastEntry?: domain.MinuteOfDay,
): domain.DayHours {
	const until = end === undefined ? undefined : at(end);
	const fields = { ...moment(on, start), end: until, lastEntry };
	return accepted(domain.dayHours(fields));
}

export function span(
	first: number,
	last: number,
	closed: number[] = [],
): domain.Span {
	return {
		...basic,
		firstDay: day(first),
		lastDay: day(last),
		start: at(10),
		end: at(18),
		closedDays: closed.map(day),
		specialHours: [],
		cancelledDays: [],
	};
}

export function unstatedSpan(first: number, last: number): domain.Span {
	return { ...span(first, last), closedDays: undefined };
}

export function spanned(fields: domain.Span): domain.Spanned {
	return accepted(domain.spanning(fields));
}

export function between(first: number, last: number): domain.DayRange {
	return { first: day(first), last: day(last) };
}
