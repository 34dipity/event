import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
	acceptedOmissions,
	acceptedPlainValues,
	check,
	domain,
	type Part,
	withoutError,
} from "./type-check.ts";

const PARTS: Part[] = [
	["d.SearchableRow", "row", "d.EventRecord", "undefined"],
	["d.SearchableRow", "text", "string", "undefined"],
	["d.Conditions", "words", "readonly string[]", "undefined"],
	["d.Conditions", "areas", "readonly string[]", "undefined"],
	["d.Conditions", "admitsPrefectureAlone", "undefined"],
	["d.Conditions", "categories", "readonly string[]", "undefined"],
	["d.Conditions", "modes", 'readonly d.Attendance["mode"][]', "undefined"],
	["d.Conditions", "isFree", "undefined"],
];

const CHANGES = [
	"(held: d.SearchableRow) => { held.row = held.row; }",
	"(held: d.SearchableRow) => { held.text = held.text; }",
	"(held: d.Conditions) => { held.words = held.words; }",
	"(held: d.Conditions) => { held.areas = held.areas; }",
	"(held: d.Conditions) => { held.admitsPrefectureAlone = true; }",
	"(held: d.Conditions) => { held.categories = held.categories; }",
	"(held: d.Conditions) => { held.modes = held.modes; }",
	"(held: d.Conditions) => { held.isFree = true; }",
];

test("the type check refuses a plain or a missing part of a search", () => {
	deepStrictEqual(acceptedPlainValues(PARTS), []);
	deepStrictEqual(acceptedOmissions(PARTS), []);
});

test("the type check refuses a change of a searched row or of a condition", () => {
	deepStrictEqual(withoutError(CHANGES, "TS2540"), []);
});

test("the type check accepts checked values as the parts of a search", () => {
	const result = check([
		`import * as d from ${JSON.stringify(domain)};`,
		'const modes = ["onsite", "online"] as const;',
		"export function search(row: d.Row, query: string): boolean {",
		"\tconst path: readonly d.Area[] = row.areas.map(({ area }) => area);",
		"\tconst searched: d.SearchableRow = d.searchable(row);",
		"\treturn d.satisfies(searched, {",
		"\t\twords: d.keywords(query),",
		"\t\tareas: path,",
		"\t\tadmitsPrefectureAlone: true,",
		"\t\tcategories: row.categories,",
		"\t\tmodes,",
		"\t\tisFree: false,",
		"\t});",
		"}",
	]);
	strictEqual(result, "0 ");
});
