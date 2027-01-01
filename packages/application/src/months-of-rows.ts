import {
	calendarEntries,
	civilDate,
	type DayNumber,
	dayOf,
	type Row,
} from "@event/domain";

export interface MonthOfRows {
	readonly first: DayNumber;
	readonly rows: readonly Row[];
}

function monthOf(day: DayNumber): DayNumber {
	return dayOf({ ...civilDate(day), day: 1 }) ?? day;
}

function monthsOf({ id, schedule }: Row): DayNumber[] {
	const days = calendarEntries(id, schedule).map(({ firstDay }) => firstDay);
	return [...new Set(days.map(monthOf))];
}

export function monthsOfRows(rows: readonly Row[]): MonthOfRows[] {
	const standing = rows.flatMap((row) =>
		monthsOf(row).map((first) => ({ first, row })),
	);
	return [...Map.groupBy(standing, ({ first }) => first)]
		.map(([first, held]) => ({ first, rows: held.map(({ row }) => row) }))
		.sort((left, right) => left.first - right.first);
}
