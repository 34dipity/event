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

type HolidayListRefusal = FormRefusal | "not-a-day" | PublicHolidaysRefusal;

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

export function readPublicHolidays(
	text: string,
): Result<PublicHolidays, ListProblem<HolidayListRefusal>> {
	const read = readEntries(text, FORM);
	if (!read.ok) {
		return read;
	}
	const entries = read.value;
	const period = periodOf(entries);
	const holidaysOf = (
		listed: readonly Entry<DayNumber>[],
	): Result<PublicHolidays, PublicHolidaysRefusal> =>
		publicHolidays({ ...period, days: listed.map(({ key }) => key) });
	const made = holidaysOf(entries);
	if (made.ok) {
		return made;
	}
	const { reason } = made;
	return refusedAt(refusedLine(reason, entries, holidaysOf), reason);
}
