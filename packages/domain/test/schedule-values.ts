import { ok } from "node:assert/strict";
import * as domain from "../src/index.ts";

export function reasonOf(made: domain.Result<unknown, string>): string {
	return made.ok ? "accepted" : made.reason;
}

function accepted<Value>(made: domain.Result<Value, string>): Value {
	ok(made.ok);
	return made.value;
}

function known<Value>(value: Value | undefined): Value {
	ok(value !== undefined);
	return value;
}

export function day(value: number): domain.DayNumber {
	return known(domain.dayNumber(value));
}

export function at(hour: number, minute = 0): domain.MinuteOfDay {
	return known(domain.minuteOfDay(hour, minute));
}

const scheduled: domain.Status = { kind: "scheduled" };

export const basic = {
	end: undefined,
	lastEntry: undefined,
	status: scheduled,
};

export function held(
	on: number,
	start?: domain.MinuteOfDay,
): domain.Occurrence {
	return accepted(domain.occurrence({ ...basic, day: day(on), start }));
}
