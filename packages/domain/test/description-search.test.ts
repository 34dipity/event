import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { array, assert, boolean, nat, property } from "fast-check";
import * as domain from "../src/index.ts";
import { weekdayOn } from "./days.ts";
import { between, day } from "./schedule-values.ts";

type Days = readonly domain.DayNumber[];
type Weekdays = domain.DaysDescription["weekdays"];

function listed(first: number, last: number): Days {
	const length = Math.max(0, last - first + 1);
	return Array.from({ length }, (_, index) => day(first + index));
}

function lengthOf({ weekdays, ranges }: domain.DaysDescription): number {
	const exceptions = weekdays.flatMap((each) => each.exceptions);
	const edges = ranges.flatMap(({ first, last }) => [first, last]);
	return weekdays.length + exceptions.length + new Set(edges).size;
}

function everyChoice(missing: Days): Weekdays[] {
	const choices: Weekdays[] = [[]];
	for (const weekday of [4, 5, 6, 7, 8, 9, 10].map(weekdayOn)) {
		const exceptions = missing.filter((value) => weekdayOn(value) === weekday);
		choices.push(
			...choices.map((choice) => [...choice, { weekday, exceptions }]),
		);
	}
	return choices;
}

function searched(
	held: Days,
	{ first, last }: domain.DayRange,
): domain.DaysDescription {
	const inside = listed(first, last);
	const names = new Map(inside.map((value) => [value, weekdayOn(value)]));
	const isHeld = new Set(held);
	const runs = [...Map.groupBy(held, (value, index) => value - index).values()];
	return everyChoice(inside.filter((value) => !isHeld.has(value)))
		.map((weekdays) => ({
			weekdays,
			ranges: runs.flatMap((run) => {
				const left = run.filter(
					(value) =>
						!weekdays.some(({ weekday }) => weekday === names.get(value)),
				);
				return left
					.slice(0, 1)
					.map((start) => ({ first: start, last: left.at(-1) ?? start }));
			}),
		}))
		.reduce((shortest, each) =>
			lengthOf(each) < lengthOf(shortest) ? each : shortest,
		);
}

test("describeDays agrees with a search that writes every description", async () => {
	ok("describeDays" in domain);
	const agree = (held: Days, period: domain.DayRange): void =>
		deepStrictEqual(domain.describeDays(held, period), searched(held, period));
	const longest = between(0, 3659);
	agree(listed(0, 3659), longest);
	agree(
		listed(0, 3659).filter((value) => value % 2 === 0),
		longest,
	);
	const week = array(boolean(), { minLength: 7, maxLength: 7 });
	const turns = array(nat(9), { minLength: 1, maxLength: 100, size: "max" });
	const check = (
		usual: boolean[],
		changes: number[],
		early: number,
		late: number,
	): void => {
		const last = changes.length - 1;
		const held = listed(0, last).filter(
			(value) => usual[value % 7] !== (changes[value] === 0),
		);
		agree(held, between(early, last - late));
	};
	await assert(property(week, turns, nat(9), nat(9), check));
});
