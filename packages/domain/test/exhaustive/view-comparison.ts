import { fail, strictEqual } from "node:assert/strict";
import * as domain from "../../src/index.ts";
import { between } from "../schedule-values.ts";
import {
	changedLines,
	dailyLines,
	dayLine,
	isHeld,
	listedDays,
	runLine,
	runningLines,
} from "./view-model.ts";
import type { Scope } from "./view-scope.ts";

export function everyDay(): domain.DayRange {
	return between(9, 403);
}

function covers(
	entry: domain.DayEntry<domain.Scheduled>,
	held: domain.OpenDay,
): boolean {
	const { day, start = "unstated" } = held;
	return entry.rank === "run"
		? entry.day <= day && day <= entry.lastDay
		: entry.day === day && entry.rank === start;
}

export function countCovered({ events }: Scope): number {
	const changes = domain.changedEntries(events, everyDay());
	const entries = Map.groupBy(changes, (entry) => entry.event);
	const shows = events
		.map(listedDays)
		.flatMap(({ event, days }) =>
			days.map((held) => ({ held, own: entries.get(event) ?? [] })),
		);
	for (const { held, own } of shows) {
		const covering = own.filter((entry) => covers(entry, held));
		strictEqual(covering.length, isHeld(held) ? 0 : 1);
	}
	return shows.length;
}

export function agree(
	found: readonly string[],
	expected: readonly string[],
	{ first, last }: domain.OpenRange,
): void {
	const length = Math.max(found.length, expected.length);
	const place = Array.from({ length }, (_, index) => index).find(
		(index) => found[index] !== expected[index],
	);
	if (place !== undefined) {
		const pair = `${found[place]}, not ${expected[place]}`;
		fail(`${first} to ${last}, entry ${place}: ${pair}`);
	}
}

function openLine(held: domain.OpenDay): string {
	const { day, start, end, lastEntry, status } = held;
	return [day, start, end, lastEntry, status].join(" ");
}

export function compareAhead({ events, ranges }: Scope): number {
	const starts = new Set(ranges.map(({ first }) => first));
	for (const { event, days } of events.map(listedDays)) {
		const held = days.filter(isHeld);
		for (const first of starts) {
			const found = domain.daysAhead(event.schedule, first).map(openLine);
			const ahead = held.filter(({ day }) => day >= first).map(openLine);
			agree(found, ahead, { first, last: undefined });
		}
	}
	return events.length * starts.size;
}

export function compareDaily({ events, ranges }: Scope): number {
	const listed = events.map(listedDays);
	for (const range of ranges) {
		const found = domain.dailyEntries(events, range).map(dayLine);
		const lines = listed.flatMap((each) => dailyLines(each, range));
		agree(found, lines.sort(), range);
	}
	return events.length * ranges.length;
}

export function compareRunning({ events, ranges }: Scope): number {
	const listed = events.map(listedDays);
	const end = ranges.at(-1)?.last;
	for (const range of ranges) {
		const last = range.last === end ? undefined : range.last;
		const found = domain.runningEntries(events, { ...range, last });
		const lines = listed.flatMap((each) => runningLines(each, range));
		agree(found.map(runLine), lines.sort(), range);
	}
	return events.length * ranges.length;
}

export function compareChanged({ events, ranges }: Scope): number {
	const listed = events.map(listedDays);
	for (const range of ranges) {
		const found = domain.changedEntries(events, range).map(dayLine);
		const lines = listed.flatMap((each) => changedLines(each, range));
		agree(found, lines.sort(), range);
	}
	return events.length * ranges.length;
}
