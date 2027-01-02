import {
	calendarEntries,
	changedEntries,
	civilDate,
	type DayNumber,
	type DayRange,
	dailyEntries,
	dayOf,
	type Row,
} from "@event/domain";

const MONTHS_IN_A_YEAR = 12;

function firstDaysOfMonths({ first, last }: DayRange): DayNumber[] {
	const { year, month } = civilDate(first);
	const end = civilDate(last);
	const years = end.year - year;
	const length = years * MONTHS_IN_A_YEAR + end.month - month + 1;
	return Array.from({ length }, (_, index) => {
		const since = month - 1 + index;
		const date = {
			year: year + Math.floor(since / MONTHS_IN_A_YEAR),
			month: (since % MONTHS_IN_A_YEAR) + 1,
			day: 1,
		};
		return dayOf(date) ?? first;
	});
}

function rangeTo(first: DayNumber, days: readonly DayNumber[]): DayRange {
	const ordered = [first, ...days].sort((left, right) => left - right);
	return { first, last: ordered.at(-1) ?? first };
}

export function listedMonths(
	rows: readonly Row[],
	first: DayNumber,
): DayNumber[] {
	const entries = rows.flatMap((row) => calendarEntries(row.id, row.schedule));
	const whole = rangeTo(
		first,
		entries.map(({ lastDay }) => lastDay),
	);
	const changes = changedEntries(rows, whole);
	const listed = rangeTo(first, [
		...dailyEntries(rows, whole).map(({ day }) => day),
		...changes.map(({ day, lastDay }) => lastDay ?? day),
	]);
	return firstDaysOfMonths(listed);
}
