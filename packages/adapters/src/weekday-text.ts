import type { DayNumber, Weekday } from "@event/domain";

const LETTERS: Readonly<Record<Weekday, string>> = {
	monday: "月",
	tuesday: "火",
	wednesday: "水",
	thursday: "木",
	friday: "金",
	saturday: "土",
	sunday: "日",
};

const FIRST_MONDAY = 4;

export function weekdayLetter(day: DayNumber): string {
	return Object.values(LETTERS).reduce((found, letter, place) =>
		(day - FIRST_MONDAY - place) % 7 === 0 ? letter : found,
	);
}

export function weekdayName(weekday: Weekday): string {
	return `${LETTERS[weekday]}曜日`;
}
