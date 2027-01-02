import { type DayNumber, daysBetween } from "./calendar.ts";
import type { DayRange } from "./schedule.ts";
import { fallsOn, WEEKDAYS, type Weekday } from "./weekday.ts";

interface DescribedWeekday {
	readonly weekday: Weekday;
	readonly exceptions: readonly DayNumber[];
}

export interface DaysDescription {
	readonly weekdays: readonly DescribedWeekday[];
	readonly ranges: readonly DayRange[];
}

type Names = readonly (Weekday | undefined)[];

function neighborhoods(days: readonly DayNumber[]): DayNumber[][] {
	const starts = days.flatMap((day, index) =>
		day - 1 === days[index - 1] ? [] : [index],
	);
	return starts.map((start, position) =>
		days.slice(start, starts[position + 1]),
	);
}

function rangeOver(days: readonly DayNumber[]): DayRange[] {
	const [first] = days;
	return first === undefined ? [] : [{ first, last: days.at(-1) ?? first }];
}

function everyChoice(
	weekdays: readonly DescribedWeekday[],
): DescribedWeekday[][] {
	const choices: DescribedWeekday[][] = [[]];
	for (const weekday of weekdays) {
		choices.push(...choices.map((choice) => [...choice, weekday]));
	}
	return choices;
}

function lengthOf(
	weekdays: readonly DescribedWeekday[],
	groups: readonly Names[][],
): number {
	const chosen: Names = weekdays.map(({ weekday }) => weekday);
	const words = weekdays.map(({ exceptions }) => 1 + exceptions.length);
	const ends = groups.flatMap((alike) =>
		alike.slice(0, 1).map((names) => {
			const left = names.filter((name) => !chosen.includes(name));
			return alike.length * Math.min(left.length, 2);
		}),
	);
	return [...words, ...ends].reduce((sum, each) => sum + each, 0);
}

export function describeDays(
	days: readonly DayNumber[],
	period: DayRange,
): DaysDescription {
	const held = new Set(days);
	const inside = new Set(daysBetween(period.first, period.last));
	const missing = [...inside].filter((day) => !held.has(day));
	const runs = neighborhoods([...held].sort((left, right) => left - right));
	const described = WEEKDAYS.map((weekday) => ({
		weekday,
		exceptions: missing.filter((day) => fallsOn(day, weekday)),
	}));
	const nameOf = (day: DayNumber): Weekday | undefined =>
		WEEKDAYS.find((weekday) => inside.has(day) && fallsOn(day, weekday));
	const named = runs.map((run) => run.map(nameOf));
	const patterns = named.map((names) => names.join());
	const groups = [...new Set(patterns)].map((pattern) =>
		named.filter((_, index) => patterns[index] === pattern),
	);
	const { weekdays } = everyChoice(described)
		.map((choice) => ({ weekdays: choice, length: lengthOf(choice, groups) }))
		.reduce((shortest, each) =>
			each.length < shortest.length ? each : shortest,
		);
	const isLeft = (day: DayNumber): boolean =>
		!weekdays.some(({ weekday }) => weekday === nameOf(day));
	return {
		weekdays,
		ranges: runs.flatMap((run) => rangeOver(run.filter(isLeft))),
	};
}
