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

function lengthOf({ weekdays, ranges }: DaysDescription): number {
	const exceptions = weekdays.flatMap((each) => each.exceptions);
	const edges = ranges.flatMap(({ first, last }) => [first, last]);
	return weekdays.length + exceptions.length + new Set(edges).size;
}

function neighborhoods(days: readonly DayNumber[]): DayNumber[][] {
	const groups = Map.groupBy(days, (day, index) => day - index);
	return [...groups.values()];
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
	return everyChoice(described)
		.map((weekdays) => {
			const isLeft = (day: DayNumber): boolean =>
				!(
					inside.has(day) &&
					weekdays.some(({ weekday }) => fallsOn(day, weekday))
				);
			return {
				weekdays,
				ranges: runs.flatMap((run) => rangeOver(run.filter(isLeft))),
			};
		})
		.reduce((shortest, each) =>
			lengthOf(each) < lengthOf(shortest) ? each : shortest,
		);
}
