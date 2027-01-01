import type { DayNumber } from "./calendar.ts";

export const WEEKDAYS = [
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
	"sunday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

const FIRST_MONDAY = 4;

export function fallsOn(day: DayNumber, weekday: Weekday): boolean {
	return WEEKDAYS.at((day - FIRST_MONDAY) % 7) === weekday;
}
