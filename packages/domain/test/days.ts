import { ok } from "node:assert/strict";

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
