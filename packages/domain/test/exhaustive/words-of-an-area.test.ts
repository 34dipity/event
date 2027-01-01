import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { areaTableOf } from "../event-values.ts";
import { finds, rowWith, visitIn } from "../row-values.ts";

const COUNTRY: readonly [code: string, name: string, path: string][] = [
	["45", "星見県", "|星見県"],
	["45100", "青葉市", "|星見県|青葉市"],
	["45101", "青葉市北区", "|星見県|青葉市|北区"],
	["45102", "青葉市若北区", "|星見県|青葉市|若北区"],
	["45103", "青葉市市場区", "|星見県|青葉市|市場区"],
	["45110", "十日市市", "|星見県|十日市市"],
	["45111", "十日市市北区", "|星見県|十日市市|北区"],
	["45201", "村星市", "|星見県|村星市"],
	["45202", "東村星市", "|星見県|東村星市"],
	["45301", "星郡町", "|星見県|星郡町"],
	["45302", "星見県町", "|星見県|星見県町"],
	["45401", "星村", "|星見県|星村"],
	["46", "東星都", "|東星都"],
	["46101", "北区", "|東星都|北区"],
	["47", "星都府", "|星都府"],
	["47100", "星都市", "|星都府|星都市"],
	["47101", "星都市東区", "|星都府|星都市|東区"],
];

interface Place {
	readonly path: string;
	readonly row: domain.Row;
}

function everyPlace(): Place[] {
	const names = COUNTRY.map(([code, name]): [string, string] => [code, name]);
	const table = areaTableOf(...names);
	return COUNTRY.map(([code, , path]) => {
		return { path, row: rowWith({ attendance: visitIn(code) }, table) };
	});
}

function startsOf(text: string): string[] {
	return Array.from(text, (_, place) => text.slice(0, place + 1));
}

function everyWord(): string[] {
	const paths = COUNTRY.map(([, , path]) => path.replaceAll("|", ""));
	const ends = paths.flatMap((path) =>
		Array.from(path, (_, place) => path.slice(place)),
	);
	return [...new Set(ends.flatMap(startsOf))];
}

test("searchable finds every event of an area by each start of its name", () => {
	ok("searchable" in domain);
	const rows = everyPlace().map(({ row }) => row);
	for (const [code, name] of COUNTRY) {
		const inside = rows.filter(({ areas }) =>
			areas.some(({ area }) => area === code),
		);
		ok(inside.length > 0);
		for (const row of inside) {
			const lost = startsOf(name).filter((word) => !finds(row, word));
			deepStrictEqual(lost, []);
		}
	}
});

test("searchable finds no area by a word from the middle of its name", () => {
	ok("searchable" in domain);
	const places = everyPlace();
	const unfound = everyWord().filter((word) => {
		const signs = Array.from(word).join("\\|?");
		const start = new RegExp(`\\|${signs}`);
		const found = places.filter(({ row }) => finds(row, word));
		deepStrictEqual(
			found.map(({ path }) => path),
			COUNTRY.map(([, , path]) => path).filter((path) => start.test(path)),
		);
		return found.length === 0;
	});
	const middles = ["見県", "葉市", "日市市", "市北区", "郡町", "町", "都"];
	deepStrictEqual(
		middles.filter((word) => !unfound.includes(word)),
		[],
	);
});
