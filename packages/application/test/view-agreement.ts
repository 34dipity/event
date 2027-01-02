import { ok, strictEqual } from "node:assert/strict";
import * as domain from "@event/domain";
import { sampleAreas } from "@event/samples";
import * as application from "../src/index.ts";
import { accepted, known } from "./checked.ts";
import { contentOf, editionOf } from "./editions.ts";
import { dateOf, on } from "./schedules.ts";

function rowsOf(records: readonly domain.EventRecord[]): domain.Row[] {
	const areas = sampleAreas();
	return records.map((record) => accepted(domain.rowOf(record, areas)));
}

function entryLines(
	rows: readonly domain.Row[],
	range: domain.DayRange,
): string[] {
	return [domain.dailyEntries, domain.changedEntries].flatMap((view) =>
		view(rows, range).map(({ day, event }) => `${event.id} ${day}`),
	);
}

function runLines(
	rows: readonly domain.Row[],
	{ first, last }: domain.DayRange,
): string[] {
	return [last, undefined].flatMap((end) =>
		domain
			.runningEntries(rows, { first, last: end })
			.map(({ lastDay, event }) => `${event.id} ${lastDay}`),
	);
}

function agree(
	found: readonly string[],
	expected: readonly string[],
	{ first, last }: domain.DayRange,
): void {
	const place = found.findIndex((line, at) => line !== expected[at]);
	const range = `${dateOf(first)} to ${dateOf(last)}`;
	strictEqual(found[place], expected[place], range);
	strictEqual(found.length, expected.length, range);
}

function rangesBetween(dates: readonly string[]): domain.DayRange[] {
	const days = dates.map(on);
	return days.flatMap((first) =>
		days.filter((last) => first <= last).map((last) => ({ first, last })),
	);
}

export async function agreeInEachRange(
	records: readonly domain.EventRecord[],
	dates: readonly string[],
): Promise<void> {
	const edition = editionOf(contentOf(records));
	const rows = rowsOf(records);
	for (const range of rangesBetween(dates)) {
		const held = accepted(await application.rowsWithin(edition, range));
		agree(entryLines(held, range), entryLines(rows, range), range);
		agree(runLines(held, range), runLines(rows, range), range);
	}
}

export function fillTheLastMonth(records: readonly domain.EventRecord[]): void {
	const first = known(contentOf(records).months.at(-1)).first;
	const range = { first, last: domain.lastDayOfMonth(first) };
	ok(entryLines(rowsOf(records), range).length > 0, dateOf(first));
}

export function endWithTheMonths(
	records: readonly domain.EventRecord[],
	dates: readonly string[],
): void {
	const rows = rowsOf(records);
	const latest = known(contentOf(records).months.at(-1)).first;
	for (const first of dates.map(on)) {
		const ends = [first, latest].map(domain.lastDayOfMonth);
		const [, last = first] = ends.sort((left, right) => left - right);
		const open = { first, last: on("2100-01-01") };
		agree(entryLines(rows, { first, last }), entryLines(rows, open), open);
	}
}
