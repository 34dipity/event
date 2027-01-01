import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { check, domain, withoutError } from "./type-check.ts";

const PLAIN_VALUES = [
	"(text: string): d.FoldedText => text",
	"(line: d.Line): d.FoldedText => line",
	"(texts: { anywhere: string; fromStart: string }): d.SearchText => texts",
	"(text: d.SearchText): d.SearchText => ({ ...text, anywhere: '' })",
	"(words: string[]): Parameters<typeof d.findsEvery>[1] => words",
];

test("the type check refuses a plain value as a fold, a search text, or words", () => {
	deepStrictEqual(withoutError(PLAIN_VALUES, "TS2322"), []);
});

test("the type check accepts a fold as plain text and keywords as words", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		"type Text = Parameters<typeof d.findsEvery>[0];",
		"type Words = Parameters<typeof d.findsEvery>[1];",
		"export const plain = (fold: d.FoldedText): string => fold;",
		"export const words = (held: ReturnType<typeof d.keywords>): Words => held;",
		"export const text = (held: ReturnType<typeof d.searchText>): Text => held;",
	]);
	strictEqual(result, "0 ");
});
