import type { Brand } from "./brand.ts";

export type DayNumber = Brand<number, "DayNumber">;

const FURTHEST_DAY = 100_000_000;

function isDayNumber(value: number): value is DayNumber {
	return Number.isInteger(value) && Math.abs(value) <= FURTHEST_DAY;
}

export function dayNumber(value: number): DayNumber | undefined {
	return isDayNumber(value) ? value : undefined;
}
