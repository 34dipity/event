import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { areaTableOf } from "./event-values.ts";
import { finds, rowWith, smallCountry, visitIn } from "./row-values.ts";

function rowAt(
	area: string,
	address: string,
	table = smallCountry(),
): domain.Row {
	const attendance = visitIn(area, { address: lineOf(address) });
	return rowWith({ attendance }, table);
}

test("searchable offers the rest of an address at any place and each name from its start", () => {
	ok("searchable" in domain);
	const row = rowAt("45102", "星見県青葉市西区若月町1-2");
	const places = ["ソラまつり", "ソラホール", "若月町1-2"];
	const starts = ["星見県青葉市西区", "青葉市西区", "西区"];
	const expected = domain.searchText(
		places,
		starts.map((start) => `${start}若月町1-2`),
	);
	deepStrictEqual(domain.searchable(row).text, expected);
});

test("searchable finds no event by the end of a name in its address", () => {
	ok("searchable" in domain);
	const valley = areaTableOf(["45", "星見県"], ["45302", "霧ケ谷町"]);
	const visits: [row: domain.Row, words: string][] = [
		[rowAt("45102", "星見県青葉市西区若月町1-2"), "見県 葉市 市西区 区"],
		[rowAt("45301", "星見県冬森町若月1-2"), "見県冬森町 森町 町若月"],
		[rowAt("46101", "海辺都　若葉区　若月町1-2"), "辺都 葉区 都若葉区"],
		[rowAt("45100", "青葉市若月町1-2"), "葉市 市若月町"],
		[rowAt("45302", "星見県霧ヶ谷町若月1-2", valley), "谷町 ヶ谷町"],
	];
	for (const [row, words] of visits) {
		const found = words.split(" ").filter((word) => finds(row, word));
		deepStrictEqual(found, []);
	}
});

test("searchable finds an event by the names that its address leaves out", () => {
	ok("searchable" in domain);
	const visits: [area: string, address: string, words: string][] = [
		["45102", "青葉市西区若月町1-2", "星見県青葉市西区若月町1-2"],
		["45102", "西区若月町1-2", "星見県青葉市西区若月 青葉市西区若月"],
		["45102", "星見県西区若月町1-2", "星見県西区若月 星見県青葉市西区若月"],
		["45301", "星見県若月1-2", "星見県若月 冬森町若月 月1"],
		["45100", "若月町1-2", "星見県青葉市若月町 青葉市若月町1-2 月町"],
	];
	for (const [area, address, words] of visits) {
		const row = rowAt(area, address);
		const lost = words.split(" ").filter((word) => !finds(row, word));
		deepStrictEqual(lost, []);
	}
});
