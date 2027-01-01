import type { CivilDate } from "../../src/index.ts";

const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeap(year: number): boolean {
	return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function lengthOf(year: number, month: number): number {
	return month === 2 && isLeap(year) ? 29 : (LENGTHS[month - 1] ?? Number.NaN);
}

export function shown(date: CivilDate): string {
	return `${date.year}-${date.month}-${date.day}`;
}
