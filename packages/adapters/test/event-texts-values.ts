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
