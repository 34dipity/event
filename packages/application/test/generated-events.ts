import * as domain from "@event/domain";
import {
	type Arbitrary,
	array,
	constantFrom,
	integer,
	oneof,
	tuple,
	uniqueArray,
} from "fast-check";
import { accepted, known } from "./checked.ts";
import { eventOf } from "./editions.ts";
import { at, dateOf, on, once, STATUSES, spanOf } from "./schedules.ts";

const LONGEST_SPAN = 150;

function dates(): Arbitrary<string> {
	const window = { min: on("2026-12-20"), max: on("2027-06-30") };
	return integer(window).map((day) => dateOf(known(domain.dayNumber(day))));
}

function hours(): Arbitrary<Partial<domain.Hours>> {
	return constantFrom(
		{},
		{ start: at(10), end: at(18) },
		{ start: at(22), end: at(29) },
		{ start: at(25) },
	);
}

function possible(
	made: Arbitrary<domain.Result<domain.Schedule, string>>,
): Arbitrary<domain.Schedule> {
	return made.filter(({ ok }) => ok).map(accepted);
}

function lists(): Arbitrary<domain.Schedule> {
	const shows = tuple(dates(), hours(), constantFrom(...STATUSES));
	return possible(
		array(shows, { minLength: 1, maxLength: 4 }).map((list) =>
			domain.dated(
				list.map(([date, time, status]) => once(date, { ...time, status })),
			),
		),
	);
}

function spans(): Arbitrary<domain.Schedule> {
	const offsets = uniqueArray(integer({ min: 1, max: LONGEST_SPAN }));
	const length = integer({ min: 1, max: LONGEST_SPAN });
	const status = constantFrom(...STATUSES);
	return possible(
		tuple(dates(), length, offsets, hours(), status).map(
			([date, lastOffset, chosen, time, held]) => {
				const first = on(date);
				const inside = chosen
					.filter((offset) => offset < lastOffset)
					.map((offset) => known(domain.dayNumber(first + offset)));
				const last = dateOf(known(domain.dayNumber(first + lastOffset)));
				const closedDays = inside.filter((day) => day % 2 === 0);
				const cancelledDays = inside.filter((day) => day % 2 !== 0);
				const stated = { ...time, status: held, closedDays, cancelledDays };
				return domain.spanning(spanOf(date, last, stated));
			},
		),
	);
}

export function generatedEvents(): Arbitrary<domain.EventRecord[]> {
	const schedules = array(oneof(lists(), spans()), { minLength: 1 });
	return schedules.map((list) =>
		list.map((schedule, place) => eventOf(String(place), schedule)),
	);
}
