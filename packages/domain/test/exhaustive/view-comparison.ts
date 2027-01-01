import { fail } from "node:assert/strict";
import * as domain from "../../src/index.ts";
import {
	changedLines,
	dailyLines,
	dayLine,
	listedDays,
	runLine,
	runningLines,
} from "./view-model.ts";
import type { Scope } from "./view-scope.ts";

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
