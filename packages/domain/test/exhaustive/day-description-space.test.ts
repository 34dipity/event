import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { between, day } from "../schedule-values.ts";

interface Part {
	readonly held: number;
	readonly cost: number;
}

const WORD = 1_000_000;
const WEEKDAY = 10_000;
const RANGE = 100;

function subsetsOf<Value>(values: readonly Value[]): Value[][] {
	const [first, ...rest] = values;
	return first === undefined
		? [[]]
		: subsetsOf(rest).flatMap((subset) => [subset, [first, ...subset]]);
}

function maskOf(
	values: readonly number[],
	universe: readonly number[],
): number {
	return values.reduce((mask, value) => mask + 2 ** universe.indexOf(value), 0);
}

function weekdayParts(universe: readonly number[], length: number): Part[] {
	return [0, 1, 2, 3, 4, 5, 6].flatMap((weekday) => {
		const inPeriod = Array.from({ length }, (_, index) => index).filter(
			(value) => value % 7 === weekday,
		);
		const known = inPeriod.filter((value) => universe.includes(value));
		return subsetsOf(known).map((kept) => ({
			held: maskOf(kept, universe),
			cost: WORD * (1 + inPeriod.length - kept.length) + WEEKDAY,
		}));
	});
}

function rangeParts(universe: readonly number[]): Part[] {
	return universe.flatMap((first, from) =>
		universe.slice(from).flatMap((last, more) => {
			const values = universe.slice(from, from + more + 1);
			const words = first === last ? 1 : 2;
			const cost = WORD * words + RANGE + values.length;
			return last - first === more
				? [{ held: maskOf(values, universe), cost }]
				: [];
		}),
	);
}

function cheapest(parts: readonly Part[], sets: number): number[] {
	const costs = new Array<number>(sets).fill(Number.POSITIVE_INFINITY);
	costs[0] = 0;
	for (let mask = 0; mask < sets; mask += 1) {
		for (const { held, cost } of parts) {
			const joined = mask | held;
			const known = costs[mask] ?? 0;
			costs[joined] = Math.min(costs[joined] ?? 0, known + cost);
		}
	}
	return costs;
}

function costOf({ weekdays, ranges }: domain.DaysDescription): number {
	const exceptions = weekdays.flatMap((each) => each.exceptions);
	const words = ranges.map(({ first, last }) => (first === last ? 1 : 2));
	const listed = ranges.map(({ first, last }) => last - first + 1);
	const sum = (values: number[]): number =>
		values.reduce((total, value) => total + value, 0);
	return (
		WORD * (weekdays.length + exceptions.length + sum(words)) +
		WEEKDAY * weekdays.length +
		RANGE * ranges.length +
		sum(listed)
	);
}

function wrongSets(
	universe: readonly number[],
	length: number,
	offset: number,
): number[][] {
	const parts = [...weekdayParts(universe, length), ...rangeParts(universe)];
	const costs = cheapest(parts, 2 ** universe.length);
	const period = between(offset, offset + length - 1);
	return subsetsOf(universe).filter((held) => {
		const values = held.map((value) => day(value + offset));
		const found = costOf(domain.describeDays(values, period));
		return found !== costs[maskOf(held, universe)];
	});
}

test("describeDays is shortest for every set of days in up to ten days", () => {
	ok("describeDays" in domain);
	let judged = 0;
	for (const offset of [0, 1, 2, 3, 4, 5, 6]) {
		for (let length = 1; length <= 10; length += 1) {
			const universe = Array.from({ length }, (_, index) => index);
			deepStrictEqual(wrongSets(universe, length, offset), []);
			judged += 2 ** length;
		}
	}
	strictEqual(judged, 7 * 2046);
});

test("describeDays is shortest for every set of two weekdays in five weeks", () => {
	ok("describeDays" in domain);
	const weeks = [0, 7, 14, 21, 28];
	for (const length of [22, 29, 35]) {
		for (const apart of [1, 2]) {
			const universe = weeks
				.flatMap((week) => [week, week + apart])
				.filter((value) => value < length);
			deepStrictEqual(wrongSets(universe, length, 4), []);
		}
	}
});
