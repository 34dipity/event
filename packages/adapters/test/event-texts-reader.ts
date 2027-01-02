import { ok, strictEqual } from "node:assert/strict";
import type { DayRange } from "@event/domain";

type Part = "year" | "month" | "day" | "letter";
type Written = Readonly<Record<Part, string | undefined>>;
type CalendarDay = Written & { readonly value: number };

const EPOCH = Temporal.PlainDate.from("1970-01-01");

function calendarOf({ first, last }: DayRange): CalendarDay[] {
	return Array.from({ length: last - first + 1 }, (_, index) => {
		const value = first + index;
		const date = EPOCH.add({ days: value });
		return {
			value,
			year: `${date.year}`,
			month: `${date.month}`,
			day: `${date.day}`,
			letter: "月火水木金土日".charAt(date.dayOfWeek - 1),
		};
	});
}

const DATE = /^(?:(\d+)年)?(?:(\d+)月)?(\d+)日(?:（(.)）)?$/;

function written(text: string, before?: Written): Written {
	const found = DATE.exec(text);
	ok(found !== null, text);
	const [, year = before?.year, month = before?.month, day, letter] = found;
	return { year, month, day, letter };
}

function dayIn(calendar: readonly CalendarDay[], date: Written): number {
	const { year, month, day, letter } = date;
	const fitting = calendar.filter(
		(each) =>
			each.day === day &&
			each.month === month &&
			each.year === (year ?? each.year),
	);
	const [found, ...others] = fitting;
	ok(found !== undefined && others.length === 0);
	strictEqual(letter ?? found.letter, found.letter);
	return found.value;
}

function datesIn(calendar: readonly CalendarDay[], text: string): number[] {
	const [opening = "", joint, closing, ...others] = text.split(/([・〜])/);
	const start = written(opening);
	const first = dayIn(calendar, start);
	if (closing === undefined) {
		return [first];
	}
	const last = dayIn(calendar, written(closing, start));
	ok(first < last && others.length === 0);
	return joint === "・"
		? [first, last]
		: Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

const WEEKDAY = /^(.)曜日(?:（(.+)を除く）)?$/;

function itemIn(calendar: readonly CalendarDay[], text: string): number[] {
	const found = WEEKDAY.exec(text);
	if (found === null) {
		return datesIn(calendar, text);
	}
	const [, letter, exceptions] = found;
	const named = calendar.filter((each) => each.letter === letter);
	const excluded = exceptions?.split("、") ?? [];
	const missing = excluded.map((date) => dayIn(named, written(date)));
	return named
		.map(({ value }) => value)
		.filter((day) => !missing.includes(day));
}

const BETWEEN_ITEMS = /、(?![^（]*を除く）)/;

export function readerOf(period: DayRange): (text: string) => number[] {
	const calendar = calendarOf(period);
	return (text) => {
		const items = text === "" ? [] : text.split(BETWEEN_ITEMS);
		const days = new Set(items.flatMap((item) => itemIn(calendar, item)));
		return [...days].sort((left, right) => left - right);
	};
}
