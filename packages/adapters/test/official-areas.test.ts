import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

function listOf(...rows: readonly string[]): string {
	return ["code,name", ...rows, ""].join("\n");
}

test("readAreaTable reads the code and the name of each line", () => {
	ok("readAreaTable" in adapters);
	const rows = ["46,海辺県", "45100,星見市", "45,星見県", "45101,星見市南区"];
	const value = [
		{ area: "45", name: "星見県" },
		{ area: "45100", name: "星見市" },
		{ area: "45101", name: "星見市南区" },
		{ area: "46", name: "海辺県" },
	];
	const read = adapters.readAreaTable(listOf(...rows));
	deepStrictEqual(read, { ok: true, value });
});

test("readAreaTable names the first line that breaks the form of a list", () => {
	ok("readAreaTable" in adapters);
	const broken: [text: string, line: number, reason: string][] = [
		["", 1, "wrong-header"],
		["code,name", 1, "wrong-header"],
		["name,code\n45,星見県\n", 1, "wrong-header"],
		["Code,Name\n45,星見県\n", 1, "wrong-header"],
		["code,name,kana\n45,星見県\n", 1, "wrong-header"],
		["\ncode,name\n45,星見県\n", 1, "wrong-header"],
		["\uFEFFcode,name\n45,星見県\n", 1, "wrong-header"],
		["code,name\r\n45,星見県\r\n", 1, "wrong-header"],
		["code,name\n", 1, "no-entry"],
		["code,name\n45,星見県", 2, "line-feed-missing"],
		['code,name\n45,星見県\n"46', 3, "line-feed-missing"],
		["code,name\n\n45,星見県", 2, "not-two-fields"],
		[listOf("45,星見県", ""), 3, "not-two-fields"],
		[listOf("45,星見県", "48", "48"), 3, "not-two-fields"],
		[listOf("45,星見県", "46,海辺県,うみべけん"), 3, "not-two-fields"],
		[listOf('45,"星見,県"', "46"), 2, "quotation-mark"],
		[listOf("45,星見県", '"46",海辺県'), 3, "quotation-mark"],
		[listOf("45,星見県", '46,海"辺県'), 3, "quotation-mark"],
	];
	for (const [text, line, reason] of broken) {
		const read = adapters.readAreaTable(text);
		deepStrictEqual(read, { ok: false, reason: { line, reason } });
	}
});

test("readAreaTable names the first line with a refused code or name", () => {
	ok("readAreaTable" in adapters);
	const refused: [row: string, reason: string][] = [
		[",星見県", "not-a-code"],
		["48,", "not-a-code"],
		["４５,星見県", "not-a-code"],
		["45 ,星見県", "not-a-code"],
		["\uFEFF45,星見県", "not-a-code"],
		["45,", "name-empty"],
		[`45,${"星".repeat(201)}`, "name-too-long"],
		["45,星見県\r", "name-forbidden-character"],
		["45,星\uFEFF見県", "name-forbidden-character"],
		["45, 星見県", "name-blank-edge"],
		["45,\u3099星見県", "name-orphan-mark"],
		["45,星か\u3099原県", "name-not-normalized"],
	];
	for (const [row, reason] of refused) {
		const read = adapters.readAreaTable(listOf("46,海辺県", row, "48,"));
		deepStrictEqual(read, { ok: false, reason: { line: 3, reason } });
	}
});

test("readAreaTable names the first line at which the table is refused", () => {
	ok("readAreaTable" in adapters);
	const [stars, shore] = ["45,星見県", "46,海辺県"];
	const [city, town] = ["45100,星見市", "46301,港町"];
	const refused: [rows: string[], line: number, reason: string][] = [
		[[stars, city, "45,月県", stars], 4, "area-repeated"],
		[[stars, "45100,南区", city], 4, "area-repeated"],
		[[city, shore, stars, shore], 5, "area-repeated"],
		[[town, stars, stars], 4, "area-repeated"],
		[[town], 2, "prefecture-missing"],
		[[stars, city, town, "46201,浜市"], 4, "prefecture-missing"],
		[[city, "45201,青葉市", town, stars], 4, "prefecture-missing"],
		[["46101,海辺市南区", stars, "46100,海辺市"], 2, "prefecture-missing"],
		[[stars, "45101,星見市南区", "45102,星見市西区"], 3, "city-missing"],
		[["45101,星見市南区", "45131,月市東区", city, stars], 3, "city-missing"],
		[[stars, city, shore, "46101,星見市南区"], 5, "city-missing"],
		[["45131,月市東区", "45,星見区"], 2, "city-missing"],
	];
	for (const [rows, line, reason] of refused) {
		const read = adapters.readAreaTable(listOf(...rows));
		deepStrictEqual(read, { ok: false, reason: { line, reason } });
	}
});
