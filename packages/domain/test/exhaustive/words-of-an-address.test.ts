import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { lineOf } from "../checked-values.ts";
import { areaTableOf } from "../event-values.ts";
import { rowWith, visitIn } from "../row-values.ts";

const COUNTRY: readonly [code: string, name: string][] = [
	["45", "星見県"],
	["45100", "青葉市"],
	["45101", "青葉市若北区"],
	["45201", "東村星市"],
	["45301", "星郡町"],
	["46", "東星都"],
	["46101", "北区"],
];

const VISITS: readonly [area: string, path: string, front: string][] = [
	["45", "|星見県", ""],
	["45", "|星見県", "|星見県"],
	["45100", "|星見県|青葉市", ""],
	["45100", "|星見県|青葉市", "|青葉市"],
	["45100", "|星見県|青葉市", "|星見県"],
	["45100", "|星見県|青葉市", "|星見県|青葉市"],
	["45100", "|星見県|青葉市", "|1234567|星見県|青葉市"],
	["45101", "|星見県|青葉市|若北区", "|若北区"],
	["45101", "|星見県|青葉市|若北区", "|青葉市|若北区"],
	["45101", "|星見県|青葉市|若北区", "|星見県|若北区"],
	["45101", "|星見県|青葉市|若北区", "|星見県|青葉市|若北区"],
	["45201", "|星見県|東村星市", "|星見県|東村星市"],
	["45201", "|星見県|東村星市", "|1234567|東村星市"],
	["45301", "|星見県|星郡町", "|星見県|星郡町"],
	["45301", "|星見県|星郡町", "|月郡|星郡町"],
	["45301", "|星見県|星郡町", "|星見県|月郡|星郡町"],
	["45301", "|星見県|星郡町", "|1234567|月郡|星郡町"],
	["45301", "|星見県|星郡町", "|星見県|月|郡"],
	["45301", "|星見県|星郡町", "|星見県|北|星|郡|町"],
	["46101", "|東星都|北区", "|北区"],
	["46101", "|東星都|北区", "|東星都|北区"],
];
const SIGNS_WITH_A_MARK_EACH = /(?:\|.)+$/;

interface Visit {
	readonly marked: string;
	readonly row: domain.SearchableRow;
}

function everyVisit(): Visit[] {
	const table = areaTableOf(...COUNTRY);
	return VISITS.flatMap(([area, path, front]) =>
		["|北|町|8", "|若|北|区|8"].map((end) => {
			const marked = front + end;
			const [rest] = SIGNS_WITH_A_MARK_EACH.exec(marked) ?? [];
			const address = lineOf(marked.replaceAll("|", ""));
			const attendance = visitIn(area, { address });
			const row = domain.searchable(rowWith({ attendance }, table));
			return { marked: `${path}${rest}\n${marked}`, row };
		}),
	);
}

function everyPart(text: string): string[] {
	const ends = Array.from(text, (_, start) => text.slice(start));
	return ends.flatMap((end) =>
		Array.from(end, (_, last) => end.slice(0, last + 1)),
	);
}

test("searchable finds an address by each start of a name and by any part of its rest", () => {
	ok("searchable" in domain);
	const visits = everyVisit();
	const marks = visits.map(({ marked }) => marked);
	const texts = marks.join("\n").replaceAll("|", "").split("\n");
	const unfound = [...new Set(texts.flatMap(everyPart))].filter((word) => {
		const signs = Array.from(word).join("\\|?");
		const start = new RegExp(`\\|${signs}`);
		const words = domain.keywords(word);
		const found = visits.filter(({ row }) =>
			domain.findsEvery(row.text, words),
		);
		deepStrictEqual(
			found.map(({ marked }) => marked),
			marks.filter((marked) => start.test(marked)),
		);
		return found.length === 0;
	});
	const middles = ["見県", "葉市", "葉市若北区", "村星市", "67星見県"];
	deepStrictEqual(
		middles.filter((word) => !unfound.includes(word)),
		[],
	);
});
