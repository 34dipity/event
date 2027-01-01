import { civilDate, type DayNumber } from "@event/domain";
import { weekdayLetter } from "./weekday-text.ts";

export interface DayParts {
	readonly month: string;
	readonly day: string;
	readonly weekday: string;
}

export function dayParts(held: DayNumber, seen: DayNumber): DayParts {
	const { year, month, day } = civilDate(held);
	const shownYear = year === civilDate(seen).year ? "" : `${year}年`;
	return {
		month: `${shownYear}${month}月`,
		day: `${day}`,
		weekday: `日（${weekdayLetter(held)}）`,
	};
}

export function dayText(held: DayNumber, seen: DayNumber): string {
	const { month, day, weekday } = dayParts(held, seen);
	return `${month}${day}${weekday}`;
}
