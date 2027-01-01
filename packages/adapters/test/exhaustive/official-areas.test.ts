import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../../src/index.ts";

type Place = readonly [row: string, prefecture?: string, city?: string];

const COUNTRY: readonly Place[] = [
	["45,星見県"],
	["45,月県"],
	["45100,星見市", "45"],
	["45100,南区", "45"],
	["45102,星見市南区", "45", "45100,星見市"],
	["45131,月市東区", "45", "45130,月市"],
	["46,海辺県"],
	["46100,星見市", "46"],
	["46101,星見市南区", "46", "46100,星見市"],
];

function everyList(): (readonly Place[])[] {
	const lists: (readonly Place[])[] = [[]];
	for (const list of lists) {
		if (list.length < 4) {
			lists.push(...COUNTRY.map((place) => [...list, place]));
		}
	}
	return lists.slice(1);
}

function textOf(rows: readonly string[]): string {
	return ["code,name", ...rows, ""].join("\n");
}

function refused(index: number, reason: string): object {
	return { ok: false, reason: { line: index + 2, reason } };
}

function judged(list: readonly Place[]): object {
	const rows = list.map(([row]) => row);
	const codes = rows.map((row) => row.replace(/,.*/, ""));
	const repeated = codes.findIndex((code, at) => codes.indexOf(code) < at);
	if (repeated >= 0) {
		return refused(repeated, "area-repeated");
	}
	const isMissing = (needed: string | undefined): boolean =>
		needed !== undefined && ![...codes, ...rows].includes(needed);
	const alone = list.findIndex(([, prefecture]) => isMissing(prefecture));
	if (alone >= 0) {
		return refused(alone, "prefecture-missing");
	}
	const lost = list.findIndex(([, , city]) => isMissing(city));
	if (lost >= 0) {
		return refused(lost, "city-missing");
	}
	const pairs = rows.toSorted().map((row) => row.split(","));
	return { ok: true, value: pairs.map(([area, name]) => ({ area, name })) };
}

test("readAreaTable agrees with a model on every short list", () => {
	ok("readAreaTable" in adapters);
	const verdicts = new Set<string>();
	for (const list of everyList()) {
		const read = adapters.readAreaTable(textOf(list.map(([row]) => row)));
		deepStrictEqual(read, judged(list));
		verdicts.add(read.ok ? "accepted" : read.reason.reason);
	}
	deepStrictEqual([...verdicts].toSorted(), [
		"accepted",
		"area-repeated",
		"city-missing",
		"prefecture-missing",
	]);
});

test("readAreaTable names the refused line at every place of a list", () => {
	ok("readAreaTable" in adapters);
	for (const length of Array.from({ length: 40 }, (_, index) => index + 1)) {
		const towns = Array.from({ length }, (_, index) => `${45301 + index},港町`);
		for (const [index] of towns.entries()) {
			const rows = ["45,星見県", ...towns.with(index, "46301,港町")];
			const read = adapters.readAreaTable(textOf(rows));
			deepStrictEqual(read, refused(index + 1, "prefecture-missing"));
		}
	}
});
