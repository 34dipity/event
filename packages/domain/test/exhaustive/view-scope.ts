import * as domain from "../../src/index.ts";
import {
	at,
	between,
	day,
	hours,
	known,
	STATUSES,
	span,
} from "../schedule-values.ts";
import { once } from "../view-values.ts";
import { arrangements } from "./enumeration.ts";

export interface Scope {
	readonly events: readonly domain.Scheduled[];
	readonly ranges: readonly domain.DayRange[];
}

function scopeOf(
	made: readonly domain.Result<domain.Schedule, string>[],
	days: readonly number[],
): Scope {
	const schedules = made.flatMap((each) => (each.ok ? [each.value] : []));
	const events = schedules.map((schedule, index) => {
		const mixed = String((index * 7_919) % 1_000_003);
		return { id: known(domain.eventId(mixed.padStart(12, "0"))), schedule };
	});
	const ranges = days.flatMap((first) =>
		days.filter((last) => first <= last).map((last) => between(first, last)),
	);
	return { events, ranges };
}

export function everyList(): Scope {
	const times = [{}, { start: at(10), end: at(18) }, { start: at(25) }];
	const every = [10, 11, 400].flatMap((on) =>
		times.flatMap((time) =>
			STATUSES.map((status) => once(on, { ...time, status })),
		),
	);
	const lists = every.flatMap((left, place) => [
		[left],
		...every.slice(place + 1).map((right) => [left, right]),
	]);
	return scopeOf(lists.map(domain.dated), [9, 10, 11, 12, 399, 400, 401]);
}

const PLANNED: readonly domain.Status[] = [
	"scheduled",
	"cancelled",
	"postponed",
];

export function everyNeighborhood(most: number): Scope {
	const slots = [10, 11, 12, 120].flatMap((on) =>
		[at(10), at(25)].map((start) => [
			[],
			...PLANNED.map((status) => [once(on, { start, status })]),
		]),
	);
	const lists = slots.reduce<domain.Occurrence[][]>(
		(begun, choices) =>
			begun
				.flatMap((list) => choices.map((choice) => [...list, ...choice]))
				.filter((list) => list.length <= most),
		[[]],
	);
	const days = [9, 10, 11, 12, 13, 99, 100, 101, 102, 119, 120, 121];
	return scopeOf(lists.map(domain.dated), days);
}

type Kind = "open" | "closed" | "cancelled";

const KINDS: readonly Kind[] = ["open", "closed", "cancelled"];

function periodOf(kinds: readonly Kind[]): domain.Span {
	const on = (wanted: Kind): domain.DayNumber[] =>
		kinds.flatMap((kind, place) => (kind === wanted ? [day(10 + place)] : []));
	const closed = on("closed");
	const own = [...on("open"), ...on("cancelled")].filter((each) => !(each % 3));
	return {
		...span(10, 9 + kinds.length),
		closedDays: closed.length > 0 ? closed : undefined,
		cancelledDays: on("cancelled"),
		specialHours: own.map((each) => hours(each)),
	};
}

export function everySpan(patterns: readonly Kind[][]): Scope {
	const made = patterns.map(periodOf).flatMap((each) =>
		STATUSES.map((status) => {
			const earlier = { firstDay: day(5), lastDay: undefined };
			const previous = status === "rescheduled" ? [earlier] : [];
			return domain.spanning({ ...each, status, previous });
		}),
	);
	return scopeOf(made, [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 400]);
}

export function everyPattern(lengths: readonly number[]): Kind[][] {
	return lengths.flatMap((length) => arrangements(KINDS, length));
}

export function chosenSpans(): Scope {
	const runs = everyPattern([6]).map((kinds) => [
		...kinds.slice(0, 4),
		...kinds.slice(3, 4),
		...kinds.slice(3),
	]);
	const longerThanAYear: Kind[] = Array.from({ length: 394 }, () => "open");
	return everySpan([...everyPattern([2, 3, 4]), ...runs, longerThanAYear]);
}
