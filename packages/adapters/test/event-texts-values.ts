import { ok } from "node:assert/strict";
import * as domain from "@event/domain";

export function known<Value>(value: Value | undefined): Value {
	ok(value !== undefined);
	return value;
}

export function on(date: string): domain.DayNumber {
	const { year, month, day } = Temporal.PlainDate.from(date);
	return known(domain.dayOf({ year, month, day }));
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
