import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";

const COUNCIL = "星見台文化財団";
const COMMITTEE = "あおぞら市実行委員会";

test("names keeps a list of names in its given order", () => {
	ok("names" in domain);
	const lists = [
		[],
		[COUNCIL],
		[COUNCIL, COMMITTEE],
		[COMMITTEE, COUNCIL],
		["Hoshimi", "hoshimi", "Ｈoshimi"],
	];
	for (const list of lists) {
		deepStrictEqual(domain.names(list.map(lineOf)), list);
	}
	const reading = domain.reading("ほしみだい");
	ok(reading !== undefined);
	deepStrictEqual(domain.names([reading]), [reading]);
});

test("names refuses a list that repeats a name", () => {
	ok("names" in domain);
	const lists = [
		[COUNCIL, COUNCIL],
		[COUNCIL, COMMITTEE, COUNCIL],
		[COMMITTEE, COUNCIL, COUNCIL],
	];
	for (const list of lists) {
		strictEqual(domain.names(list.map(lineOf)), undefined);
	}
});

test("a list of names stays the same when its input changes later", () => {
	ok("names" in domain);
	const list = [lineOf(COUNCIL)];
	const made = domain.names(list);
	list.push(lineOf(COMMITTEE));
	deepStrictEqual(made, [COUNCIL]);
});
