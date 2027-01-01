import type { Brand } from "./brand.ts";

export type MinuteOfDay = Brand<number, "MinuteOfDay">;

const MINUTES_IN_TWO_DAYS = 2880;

function isMinuteOfDay(value: number): value is MinuteOfDay {
	return Number.isInteger(value) && value >= 0 && value < MINUTES_IN_TWO_DAYS;
}

export function minuteOfDay(
	hour: number,
	minute: number,
): MinuteOfDay | undefined {
	const whole = Number.isInteger(hour) && minute >= 0 && minute < 60;
	const total = hour * 60 + minute;
	return whole && isMinuteOfDay(total) ? total : undefined;
}
