import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

const DIGEST_OF_THE_AREAS =
	"291fafa204c0d15194e2f56af63fb92e2000d3b03f99bf26ebd23f5772abe983";

const KINDS = {
	prefecture: /^(0[1-9]|[1-3]\d|4[0-7]),.+[都道府県]$/,
	"designated city": /^\d\d1\d\d,.+市$/,
	"ward of a designated city": /^\d\d1(?!00)\d\d,.+市.+区$/,
	"special ward": /^131(?!00)\d\d,[^市]+区$/,
	"other city": /^\d\d2(?!00)\d\d,.+市$/,
	town: /^\d\d(?!300)[3-7]\d\d,.+町$/,
	village: /^\d\d(?!300)[3-7]\d\d,.+村$/,
};

function textOf(list: string): string {
	const address = new URL(`../../../data/${list}.csv`, import.meta.url);
	return readFileSync(address, "utf8");
}

function rowsOf(list: string): string[] {
	return textOf(list).split("\n").slice(1, -1);
}

test("readAreaTable reads each line of the official list in the order of the codes", () => {
	ok("readAreaTable" in adapters);
	const rows = rowsOf("areas");
	const codes = rows.map((row) => row.replace(/,.*/, ""));
	deepStrictEqual(codes, [...new Set(codes)].toSorted());
	const pairs = rows.map((row) => row.split(","));
	const value = pairs.map(([area, name]) => ({ area, name }));
	const read = adapters.readAreaTable(textOf("areas"));
	deepStrictEqual(read, { ok: true, value });
});

test("the official list of areas agrees with the official totals of each kind", () => {
	const rows = rowsOf("areas");
	const totals = Object.entries(KINDS).map(([kind, pattern]) => [
		kind,
		rows.filter((row) => pattern.test(row)).length,
	]);
	deepStrictEqual(Object.fromEntries(totals), {
		prefecture: 47,
		"designated city": 20,
		"ward of a designated city": 171,
		"special ward": 23,
		"other city": 772,
		town: 743,
		village: 189,
	});
	equal(rows.length, 1965);
});

test("each ward of the official list follows the one city that its name starts with", () => {
	const rows = rowsOf("areas");
	const cities = rows.filter((row) => row.endsWith("市"));
	const isWard = KINDS["ward of a designated city"];
	for (const ward of rows.filter((row) => isWard.test(row))) {
		const inThePrefecture = cities.filter((city) =>
			city.startsWith(ward.slice(0, 2)),
		);
		const named = inThePrefecture.filter((city) =>
			ward.startsWith(city.slice(6), 6),
		);
		deepStrictEqual(named, [cities.findLast((city) => city < ward)]);
	}
});

test("the official list of areas keeps the digest of its compared copy", () => {
	const digest = createHash("sha256").update(textOf("areas")).digest("hex");
	equal(digest, DIGEST_OF_THE_AREAS);
});
