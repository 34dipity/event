import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { readingOf } from "./event-values.ts";
import { rowWith } from "./row-values.ts";

test("searchable offers the names, the readings, and the organizers of an event", () => {
	ok("searchable" in domain);
	const row = rowWith({
		name: lineOf("ソラの市"),
		aliases: [lineOf("Sky Market"), lineOf("空市")],
		readings: [readingOf("そらのいち"), readingOf("そらいち")],
		organizers: [lineOf("月見文化財団"), lineOf("若葉商店会")],
	});
	const names = ["ソラの市", "Sky Market", "空市", "そらのいち", "そらいち"];
	const organizers = ["月見文化財団", "若葉商店会"];
	const searched = domain.searchable(row);
	strictEqual(searched.row, row);
	deepStrictEqual(
		searched.text,
		domain.searchText([...names, ...organizers], []),
	);
});

test("searchable computes the text when a search reads it first and keeps it", () => {
	ok("searchable" in domain);
	const plain = rowWith({});
	let reads = 0;
	const row: domain.Row = {
		...plain,
		get name() {
			reads += 1;
			return plain.name;
		},
	};
	const searched = Object.freeze(domain.searchable(row));
	strictEqual(reads, 0);
	const { text } = searched;
	strictEqual(reads, 1);
	strictEqual(searched.text, text);
	strictEqual(searched.row, row);
	strictEqual(reads, 1);
});
