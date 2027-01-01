import { ok } from "node:assert/strict";
import type * as domain from "../src/index.ts";
import { day } from "./schedule-values.ts";

const EPOCH = Temporal.PlainDate.from("1970-01-01");
const WEEKDAYS = [
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
	"sunday",
] as const;

export function weekdayOn(value: number): (typeof WEEKDAYS)[number] {
	const weekday = WEEKDAYS[EPOCH.add({ days: value }).dayOfWeek - 1];
	ok(weekday !== undefined);
	return weekday;
}

export function dateOf(value: number): string {
	return EPOCH.add({ days: value }).toString();
}

export function on(
	year: number,
	month: number,
	date: number,
): domain.DayNumber {
	const found = Temporal.PlainDate.from({ year, month, day: date });
	return day(EPOCH.until(found, { largestUnit: "days" }).days);
}
