import {
	civilDate,
	type DayNumber,
	type DayRange,
	dayOf,
	type PublicHolidays,
	type PublicHolidaysRefusal,
	publicHolidays,
	type Result,
} from "@event/domain";
import {
	type Entries,
	type Entry,
	type FormRefusal,
	type ListProblem,
	readEntries,
	refusedAt,
} from "./official-list.ts";
import { refusedLine } from "./refused-line.ts";

type HolidayListRefusal =
	FormRefusal | "not-a-day" | PublicHolidaysRefusal | "year-incomplete";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function dayIn(field: string): DayNumber | undefined {
	const [year = 0, month = 0, day = 0] = field.split("-").map(Number);
	return DAY.test(field) ? dayOf({ year, month, day }) : undefined;
}

const FORM = {
	header: "day,name",
	keyIn: dayIn,
	keyRefusal: "not-a-day",
} as const;

function yearOf({ key }: Entry<DayNumber>): number {
	return civilDate(key).year;
}

function periodOf([first, ...others]: Entries<DayNumber>): DayRange {
	const last = others.at(-1) ?? first;
	return {
		first: dayOf({ year: yearOf(first), month: 1, day: 1 }) ?? first.key,
		last: dayOf({ year: yearOf(last), month: 12, day: 31 }) ?? last.key,
	};
}

function holidaysOf(
	entries: Entries<DayNumber>,
): Result<PublicHolidays, ListProblem<PublicHolidaysRefusal>> {
	const period = periodOf(entries);
	const judge = (listed: readonly Entry<DayNumber>[]) =>
		publicHolidays({ ...period, days: listed.map(({ key }) => key) });
	const made = judge(entries);
	return made.ok
		? made
		: refusedAt(refusedLine(made.reason, entries, judge), made.reason);
}

const FEWEST_HOLIDAYS_OF_A_YEAR = 10;

function incompleteYear(holidays: PublicHolidays): number | undefined {
	const first = civilDate(holidays.first).year;
	const length = civilDate(holidays.last).year - first + 1;
	const years = Array.from({ length }, (_, index) => first + index);
	const listed = holidays.days.map((day) => civilDate(day).year);
	return years.find(
		(year) =>
			listed.filter((each) => each === year).length < FEWEST_HOLIDAYS_OF_A_YEAR,
	);
}

function lastLineUntil(
	year: number,
	[first, ...others]: Entries<DayNumber>,
): number {
	const last = others.filter((each) => yearOf(each) <= year).at(-1) ?? first;
	return last.line;
}

export function readPublicHolidays(
	text: string,
): Result<PublicHolidays, ListProblem<HolidayListRefusal>> {
	const read = readEntries(text, FORM);
	if (!read.ok) {
		return read;
	}
	const made = holidaysOf(read.value);
	if (!made.ok) {
		return made;
	}
	const year = incompleteYear(made.value);
	return year === undefined
		? made
		: refusedAt(lastLineUntil(year, read.value), "year-incomplete");
}
