import { assume, type Brand } from "./brand.ts";

export type DayNumber = Brand<number, "DayNumber">;

const FURTHEST_DAY = 100_000_000;

function isDayNumber(value: number): boolean {
	return Number.isInteger(value) && Math.abs(value) <= FURTHEST_DAY;
}

export function dayNumber(value: number): DayNumber | undefined {
	return isDayNumber(value) ? assume(value + 0) : undefined;
}

export function daysBetween(first: DayNumber, last: DayNumber): DayNumber[] {
	const length = last - first + 1;
	return Array.from({ length }, (_, index) => assume(first + index));
}

export function dayAfter(day: DayNumber, count: number): DayNumber {
	return assume(Math.min(day + count, FURTHEST_DAY));
}

export type Instant = Brand<number, "Instant">;

const FURTHEST_MILLISECOND = 8_640_000_000_000_000;

function isInstant(epochMilliseconds: number): boolean {
	return (
		Number.isInteger(epochMilliseconds) &&
		Math.abs(epochMilliseconds) <= FURTHEST_MILLISECOND
	);
}

export function instant(epochMilliseconds: number): Instant | undefined {
	return isInstant(epochMilliseconds)
		? assume(epochMilliseconds + 0)
		: undefined;
}

const MILLISECONDS_PER_DAY = 86_400_000;
const JAPAN_OFFSET_MILLISECONDS = 32_400_000;

export function dayInJapan(at: Instant): DayNumber {
	return assume(
		Math.floor((at + JAPAN_OFFSET_MILLISECONDS) / MILLISECONDS_PER_DAY),
	);
}

export interface CivilDate {
	readonly year: number;
	readonly month: number;
	readonly day: number;
}

const DAYS_PER_ERA = 146_097;
const DAYS_FROM_ERA_START_TO_EPOCH = 719_468;

function dateOn(day: number): CivilDate {
	const shifted = day + DAYS_FROM_ERA_START_TO_EPOCH;
	const era = Math.floor(shifted / DAYS_PER_ERA);
	const dayOfEra = shifted - era * DAYS_PER_ERA;
	const yearOfEra = Math.floor(
		(dayOfEra -
			Math.floor(dayOfEra / 1460) +
			Math.floor(dayOfEra / 36_524) -
			Math.floor(dayOfEra / 146_096)) /
			365,
	);
	const dayOfYear =
		dayOfEra -
		(365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
	const monthFromMarch = Math.floor((5 * dayOfYear + 2) / 153);
	const month = monthFromMarch < 10 ? monthFromMarch + 3 : monthFromMarch - 9;
	return {
		year: yearOfEra + era * 400 + (month <= 2 ? 1 : 0),
		month,
		day: dayOfYear - Math.floor((153 * monthFromMarch + 2) / 5) + 1,
	};
}

export function civilDate(day: DayNumber): CivilDate {
	return dateOn(day);
}

function dayCount(date: CivilDate): number {
	const year = date.month <= 2 ? date.year - 1 : date.year;
	const era = Math.floor(year / 400);
	const yearOfEra = year - era * 400;
	const monthFromMarch = date.month > 2 ? date.month - 3 : date.month + 9;
	const dayOfYear = Math.floor((153 * monthFromMarch + 2) / 5) + date.day - 1;
	const dayOfEra =
		365 * yearOfEra +
		Math.floor(yearOfEra / 4) -
		Math.floor(yearOfEra / 100) +
		dayOfYear;
	return era * DAYS_PER_ERA + dayOfEra - DAYS_FROM_ERA_START_TO_EPOCH;
}

export function lastDayOfMonth(day: DayNumber): DayNumber {
	const { year, month } = dateOn(day);
	const last = dayCount({ year, month: month + 1, day: 0 });
	return dayAfter(day, last - day);
}

export function dayOf(date: CivilDate): DayNumber | undefined {
	const day = dayCount(date);
	const found = dateOn(day);
	const same =
		found.year === date.year &&
		found.month === date.month &&
		found.day === date.day;
	return same ? dayNumber(day) : undefined;
}
