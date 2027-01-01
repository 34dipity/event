import type { Brand } from "./brand.ts";

export type MinuteOfDay = Brand<number, "MinuteOfDay">;

export const MINUTES_IN_A_DAY = 1440;
const MINUTES_IN_TWO_DAYS = 2 * MINUTES_IN_A_DAY;

function isMinuteOfDay(value: number): value is MinuteOfDay {
	return Number.isInteger(value) && value >= 0 && value < MINUTES_IN_TWO_DAYS;
}

export function minuteOfDay(
	hour: number,
	minute: number,
): MinuteOfDay | undefined {
	const whole = Number.isInteger(hour) && Number.isInteger(minute);
	const total = hour * 60 + minute + 0;
	const known = whole && minute >= 0 && minute < 60 && isMinuteOfDay(total);
	return known ? total : undefined;
}
