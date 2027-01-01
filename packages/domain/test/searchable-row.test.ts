import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { areaTableOf, readingOf } from "./event-values.ts";
import { finds, rowWith, visitIn } from "./row-values.ts";
import { accepted } from "./schedule-values.ts";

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
	const rest = "青葉野市若葉町1-2-3";
	const all = [hall.name, space, ...aliases, rest];
	const visits: [attendance: domain.Attendance, texts: string[]][] = [
		[visitIn("45", hall), all],
		[visitIn("45", hall, "mixed"), all],
		[visitIn("45", { space }), ["ソラホール", "第二会議室"]],
		[visitIn("45", { address }), ["ソラホール", rest]],
		[visitIn("45"), ["ソラホール"]],
		[{ mode: "online" }, []],
	];
	for (const [attendance, texts] of visits) {
		const row = rowWith({ attendance }, table);
		const expected = domain.searchText(["ソラまつり", ...texts], []);
		strictEqual(domain.searchable(row).text.anywhere, expected.anywhere);
	}
});

test("searchable offers an area from its prefecture, its city, and its ward", () => {
	ok("searchable" in domain);
	const table = areaTableOf(
		["45", "星見県"],
		["45100", "青葉野市"],
		["45102", "青葉野市西区"],
		["45301", "冬森町"],
		["45302", "星見県町"],
		["46", "海辺都"],
		["46101", "若葉区"],
	);
	const paths: [area: string, texts: string[]][] = [
		["45", ["星見県"]],
		["45100", ["星見県青葉野市", "青葉野市"]],
		["45102", ["星見県青葉野市西区", "青葉野市西区", "西区"]],
		["45301", ["星見県冬森町", "冬森町"]],
		["45302", ["星見県星見県町", "星見県町"]],
		["46101", ["海辺都若葉区", "若葉区"]],
	];
	for (const [area, texts] of paths) {
		const row = rowWith({ attendance: visitIn(area) }, table);
		const expected = domain.searchText([], texts);
		strictEqual(domain.searchable(row).text.fromStart, expected.fromStart);
	}
	strictEqual(domain.searchable(rowWith({})).text.fromStart, "");
});

test("searchable keeps a word about Kyoto away from a venue in Tokyo", () => {
	ok("searchable" in domain);
	const table = areaTableOf(
		["13", "東京都"],
		["13101", "冬森区"],
		["26", "京都府"],
		["26201", "若葉野市"],
	);
	const queries = ["東京", "東京都", "冬森", "京都", "京都府", "若葉野"];
	const venues: [area: string, address: string, found: string][] = [
		["13101", "東京都冬森区星見町1-2", "東京 東京都 冬森"],
		["13", "東京都冬森区星見町1-2 京都会館", "東京 東京都 冬森 京都"],
		["26201", "京都府若葉野市星見町1-2", "京都 京都府 若葉野"],
	];
	for (const [area, text, found] of venues) {
		const address = lineOf(text);
		const row = rowWith({ attendance: visitIn(area, { address }) }, table);
		strictEqual(queries.filter((query) => finds(row, query)).join(" "), found);
	}
});

const CATEGORIES: readonly domain.Category[] = [
	"cafe",
	"shop",
	"exhibition",
	"doujin",
	"festival",
	"trade-fair",
	"conference",
	"anime",
	"local",
];

test("searchable offers the names that hold for every event of a category", () => {
	ok("searchable" in domain);
	const queries: [query: string, found: string][] = [
		["コラボカフェ", "cafe"],
		["CAFE", "cafe"],
		["ポップアップストア", "shop"],
		["POP UP STORE", "shop"],
		["展示", "exhibition trade-fair"],
		["展覧会", "exhibition"],
		["同人誌即売会", "doujin"],
		["見本市", "trade-fair"],
		["展示会", "trade-fair"],
		["カンファレンス", "conference"],
		["CONFERENCE", "conference"],
		["地域の催し", "local"],
		["花火", ""],
		["アニメ", ""],
		["ソラまつり", CATEGORIES.join(" ")],
	];
	const rows = CATEGORIES.map((category) => {
		return rowWith({ categories: accepted(domain.categories([category])) });
	});
	for (const [query, found] of queries) {
		const fitting = rows.filter((row) => finds(row, query));
		strictEqual(fitting.flatMap((row) => row.categories).join(" "), found);
	}
});

test("searchable offers the names of each category and no other name", () => {
	ok("searchable" in domain);
	const lists: [list: domain.Category[], names: string[]][] = [
		[["festival"], []],
		[["anime"], []],
		[
			["cafe", "anime"],
			["コラボカフェ", "CAFE"],
		],
		[
			["exhibition", "trade-fair", "local"],
			["展示", "展覧会", "見本市", "展示会", "地域の催し"],
		],
	];
	for (const [list, names] of lists) {
		const categories = accepted(domain.categories(list));
		const expected = domain.searchText(["ソラまつり", ...names], []);
		const { text } = domain.searchable(rowWith({ categories }));
		deepStrictEqual(text, expected);
	}
});
