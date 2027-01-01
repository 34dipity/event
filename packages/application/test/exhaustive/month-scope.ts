import * as domain from "@event/domain";
import { at, once, STATUSES } from "../schedules.ts";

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
