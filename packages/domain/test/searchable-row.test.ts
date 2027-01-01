import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { areaTableOf, readingOf } from "./event-values.ts";
import { rowWith, visitIn } from "./row-values.ts";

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

test("searchable offers every text of the venue and none for an online event", () => {
	ok("searchable" in domain);
	const table = areaTableOf(["45", "星見県"]);
	const space = lineOf("第二会議室");
	const address = lineOf("星見県青葉野市若葉町1-2-3");
	const aliases = [lineOf("Winter Hall"), lineOf("冬森会館")];
	const hall = { name: lineOf("冬森ホール"), space, address, aliases };
	const all = [hall.name, space, ...aliases, address];
	const visits: [attendance: domain.Attendance, texts: string[]][] = [
		[visitIn("45", hall), all],
		[visitIn("45", hall, "mixed"), all],
		[visitIn("45", { space }), ["ソラホール", "第二会議室"]],
		[visitIn("45", { address }), ["ソラホール", address]],
		[visitIn("45"), ["ソラホール"]],
		[{ mode: "online" }, []],
	];
	for (const [attendance, texts] of visits) {
		const row = rowWith({ attendance }, table);
		const expected = domain.searchText(["ソラまつり", ...texts], []);
		strictEqual(domain.searchable(row).text.anywhere, expected.anywhere);
	}
});
