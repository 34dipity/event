import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	type Arbitrary,
	assert,
	constantFrom,
	property,
	record,
} from "fast-check";
import * as domain from "../src/index.ts";
import { writtenNames } from "./arbitrary-name.ts";
import { lineOf } from "./checked-values.ts";
import { rowWith, smallCountry, visitIn } from "./row-values.ts";
import { accepted } from "./schedule-values.ts";

const NAMES = "星見県青葉市西区";
const STARTS = [0, 3, 6];

const brackets = constantFrom<[open: string, close: string]>(
	["（", "）"],
	["(", ")"],
	["「", "」"],
	["【", "】"],
	["“", "”"],
	['"', '"'],
);

function writtenLines(): Arbitrary<domain.Line> {
	return writtenNames
		.map((text) => domain.line(text.normalize("NFC").trim()))
		.filter((made) => made.ok)
		.map(accepted);
}

function edgesOf(text: string): number[] {
	const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
	const starts = Array.from(segmenter.segment(text), ({ index }) => index);
	return [...starts, text.length];
}

function lost(text: domain.SearchText, queries: readonly string[]): string[] {
	return queries.filter(
		(query) => !domain.findsEvery(text, domain.keywords(query)),
	);
}

test("findsEvery finds a name when brackets enclose any part of it", async () => {
	ok("findsEvery" in domain);
	const law = property(writtenNames, brackets, (name, [open, close]) => {
		const edges = edgesOf(name);
		const queries = edges.flatMap((start, place) =>
			edges.slice(place).map((end) => {
				const part = name.slice(start, end);
				return name.slice(0, start) + open + part + close + name.slice(end);
			}),
		);
		deepStrictEqual(lost(domain.searchText([name], []), queries), []);
	});
	await assert(law, { numRuns: 1000 });
});

test("findsEvery finds an event by two of its facts with brackets between them", async () => {
	ok("findsEvery" in domain);
	const country = smallCountry();
	const line = writtenLines();
	const lines = record({ name: line, hall: line, space: line, rest: line });
	const law = property(lines, brackets, (written, [open, close]) => {
		const { name, hall, space, rest } = written;
		const address = lineOf(NAMES + rest);
		const attendance = visitIn("45102", { name: hall, space, address });
		const row = rowWith({ name, attendance }, country);
		const facts = [name, hall, space, address, NAMES, "西区"];
		const queries = facts.flatMap((fact) =>
			facts.map((other) => fact + open + other + close),
		);
		deepStrictEqual(lost(domain.searchable(row).text, queries), []);
	});
	await assert(law, { numRuns: 1000 });
});

test("findsEvery finds an address by each text from the start of a name or behind the names", async () => {
	ok("findsEvery" in domain);
	const country = smallCountry();
	const fronts = constantFrom("", "〒123-4567 ");
	const law = property(fronts, writtenLines(), (front, rest) => {
		const address = lineOf(front + NAMES + rest);
		const attendance = visitIn("45102", { address });
		const row = rowWith({ attendance }, country);
		const names = STARTS.map((start) => front.length + start);
		const behind = front.length + NAMES.length;
		const edges = edgesOf(address);
		const starts = [0, ...names, ...edges.filter((edge) => edge >= behind)];
		const queries = starts.flatMap((start) =>
			edges.map((end) => address.slice(start, end)),
		);
		deepStrictEqual(lost(domain.searchable(row).text, queries), []);
	});
	await assert(law, { numRuns: 1000 });
});
