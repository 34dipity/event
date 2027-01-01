import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import {
	accepted,
	basic,
	between,
	day,
	key,
	known,
	moment,
	reasonOf,
} from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";

const NAMED: [string, domain.Status][] = [
	["a", "scheduled"],
	["b", "postponed"],
	["day-1", "cancelled"],
	["day-2", "movedOnline"],
];

function everyOccurrence(): domain.Occurrence[] {
	return [10, 11].flatMap((on) =>
		[undefined, 0, 10, 24, 34].flatMap((hour) =>
			NAMED.map(([name, status]) => {
				const now = { ...moment(on, hour), key: key(name) };
				return accepted(domain.occurrence({ ...basic, ...now, status }));
			}),
		),
	);
}

function clockOf({ day: on, start }: domain.Occurrence): string {
	if (start === undefined) {
		return `on ${on}`;
	}
	return start < 1440 ? `${on} at ${start}` : `${on + 1} at ${start - 1440}`;
}

function twice(names: readonly string[]): boolean {
	return names.some((each, index) => names.indexOf(each) !== index);
}

function reasonFor(list: readonly domain.Occurrence[]): string {
	if (list.length === 0) {
		return "no-occurrence";
	}
	if (twice(list.map(clockOf))) {
		return "repeated-occurrence";
	}
	return twice(list.map((each) => each.key)) ? "repeated-key" : "accepted";
}

function ended({ day: on, status }: domain.Occurrence, today: number): boolean {
	return status === "postponed" ? today > on + 89 : today > on;
}

function judged(
	list: readonly domain.Occurrence[],
	every: readonly domain.Occurrence[],
): string {
	const made = domain.dated(list);
	const reason = reasonOf(made);
	strictEqual(reason, reasonFor(list));
	if (made.ok) {
		const event = known(domain.eventId("0123456789ab"));
		const ordered = every.filter((each) => list.includes(each));
		deepStrictEqual(made.value.occurrences, ordered);
		const entries = ordered.map(({ day: on, start, end, status, key: own }) => {
			const days = { firstDay: on, lastDay: on };
			return { identifier: `${event}-${own}`, ...days, start, end, status };
		});
		deepStrictEqual(domain.calendarEntries(event, made.value), entries);
		for (const today of [9, 10, 11, 12, 99, 100, 101]) {
			const over = list.every((each) => ended(each, today));
			strictEqual(domain.hasEnded(made.value, day(today)), over);
			const open = list.some((each) => each.day === today);
			strictEqual(domain.meets(made.value, between(today, today)), open);
		}
	}
	return reason;
}

test("dated agrees with the rules for every list of up to three occurrences", () => {
	ok("calendarEntries" in domain);
	const every = everyOccurrence();
	const lists = [0, 1, 2, 3].flatMap((length) => arrangements(every, length));
	strictEqual(lists.length, 65_641);
	const counts = countsOf(lists, (list) => judged(list, every));
	deepStrictEqual(counts, {
		"no-occurrence": 1,
		"repeated-occurrence": 24_288,
		"repeated-key": 25_304,
		accepted: 16_048,
	});
});
