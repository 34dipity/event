import { assume, type Brand } from "./brand.ts";
import { dayOf } from "./calendar.ts";

interface MonthDayFields {
	readonly month: number;
	readonly day: number;
}

export type MonthDay = Brand<MonthDayFields, "MonthDay">;

const LEAP_YEAR = 2000;

export function monthDay(month: number, day: number): MonthDay | undefined {
	return dayOf({ year: LEAP_YEAR, month, day }) === undefined
		? undefined
		: assume({ month, day });
}
