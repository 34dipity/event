import { civilDate, type DayNumber } from "@event/domain";
import { weekdayLetter } from "./weekday-text.ts";

export interface DayParts {
	readonly month: string;
	readonly day: string;
	readonly weekday: string;
}

export function dayParts(held: DayNumber): DayParts {
	const { month, day } = civilDate(held);
	return {
		month: `${month}月`,
		day: `${day}`,
		weekday: `日（${weekdayLetter(held)}）`,
	};
}
