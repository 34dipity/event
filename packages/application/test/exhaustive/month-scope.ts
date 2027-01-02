import * as domain from "@event/domain";
import { at, everyDay, once, STATUSES, spanOf } from "../schedules.ts";

const KINDS = ["open", "closed", "cancelled"] as const;

type Kind = (typeof KINDS)[number];

type Part = readonly [first: string, last: string];

function everyHours(): Partial<domain.Hours>[] {
	return [{}, { start: at(23), end: at(26) }];
}

function possible<Value>(
	made: readonly domain.Result<Value, string>[],
): Value[] {
	return made.flatMap((each) => (each.ok ? each.value : []));
}

export function everyList(): domain.Schedule[] {
	const days = ["2027-01-30", "2027-01-31", "2027-02-01", "2027-04-30"];
	const shows = days.flatMap((date) =>
		everyHours().flatMap((hours) =>
			STATUSES.map((status) => once(date, { ...hours, status })),
		),
	);
	const lists = shows.flatMap((left, place) => [
		[left],
		...shows.slice(place + 1).map((right) => [left, right]),
	]);
	return possible(lists.map(domain.dated));
}

function arrangements(length: number): Kind[][] {
	return length === 0
		? [[]]
		: arrangements(length - 1).flatMap((list) =>
				KINDS.map((kind) => [...list, kind]),
			);
}

function spansOver(...parts: readonly [Part, ...Part[]]): domain.Schedule[] {
	const [first] = parts[0];
	const last = parts.at(-1)?.[1] ?? first;
	const spans = arrangements(parts.length).flatMap((kinds) => {
		const daysOf = (wanted: Kind): domain.DayNumber[] =>
			parts.flatMap((part, place) =>
				kinds[place] === wanted ? everyDay(...part) : [],
			);
		const closedDays = daysOf("closed");
		const cancelledDays = daysOf("cancelled");
		return STATUSES.flatMap((status) =>
			everyHours().map((hours) => {
				const stated = { ...hours, closedDays, cancelledDays, status };
				return domain.spanning(spanOf(first, last, stated));
			}),
		);
	});
	return possible(spans);
}

function day(date: string): Part {
	return [date, date];
}

export function everyShorterSpan(): domain.Schedule[] {
	const end = [day("2027-01-30"), day("2027-01-31")] as const;
	return [
		...spansOver(day("2027-01-29"), ...end),
		...spansOver(day("2027-01-29"), ...end, day("2027-02-01")),
	];
}

export function everyRun(): domain.Schedule[] {
	return spansOver(
		["2027-01-20", "2027-01-30"],
		day("2027-01-31"),
		["2027-02-01", "2027-02-28"],
		["2027-03-01", "2027-03-30"],
		day("2027-03-31"),
	);
}

export function everySchedule(): domain.Schedule[] {
	return [...everyList(), ...everyShorterSpan(), ...everyRun()];
}
