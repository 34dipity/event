import {
	calendarEntries,
	type DayNumber,
	hasEnded,
	lastDayOfMonth,
	type Row,
} from "@event/domain";
import { listedMonths } from "./listed-months.ts";

export interface MonthOfRows {
	readonly first: DayNumber;
	readonly rows: readonly Row[];
}

function monthsOf(
	{ id, schedule }: Row,
	months: readonly DayNumber[],
): DayNumber[] {
	const entries = calendarEntries(id, schedule);
	const standing: DayNumber[] = [];
	for (const month of months) {
		if (hasEnded(schedule, month)) {
			return standing;
		}
		const last = lastDayOfMonth(month);
		if (entries.some(({ firstDay }) => firstDay <= last)) {
			standing.push(month);
		}
	}
	return standing;
}

export function monthsOfRows(rows: readonly Row[]): MonthOfRows[] {
	const [earliest] = rows
		.flatMap(({ id, schedule }) => calendarEntries(id, schedule))
		.sort((left, right) => left.firstDay - right.firstDay);
	if (earliest === undefined) {
		return [];
	}
	const months = listedMonths(rows, earliest.firstDay);
	const standing = rows.flatMap((row) =>
		monthsOf(row, months).map((first) => ({ first, row })),
	);
	return [...new Set(standing.map(({ first }) => first))]
		.map((month) => {
			const held = standing.filter(({ first }) => first === month);
			return { first: month, rows: held.map(({ row }) => row) };
		})
		.sort((left, right) => left.first - right.first);
}
