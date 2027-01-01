import { civilDate, type DayNumber } from "@event/domain";
import { weekdayLetter } from "./weekday-text.ts";

export interface DayParts {
	readonly month: string;
	readonly day: string;
	readonly weekday: string;
}

function partsAfter(seenYear: number | undefined, held: DayNumber): DayParts {
	const { year, month, day } = civilDate(held);
	const shownYear = year === seenYear ? "" : `${year}年`;
	return {
		month: `${shownYear}${month}月`,
		day: `${day}`,
		weekday: `日（${weekdayLetter(held)}）`,
	};
}

export function dayParts(day: DayNumber, seen: DayNumber): DayParts {
	return partsAfter(civilDate(seen).year, day);
}

export function dayPartsWithYear(day: DayNumber): DayParts {
	return partsAfter(undefined, day);
}

export function withWeekday({ month, day, weekday }: DayParts): string {
	return `${month}${day}${weekday}`;
}

export function withoutWeekday({ month, day }: DayParts): string {
	return `${month}${day}日`;
}

export function dayText(day: DayNumber, seen: DayNumber): string {
	return withWeekday(dayParts(day, seen));
}
