import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { check, domain, withoutError } from "./type-check.ts";

test("the type check finds a first occurrence in every dated schedule", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		"export function opening({ occurrences }: d.Dated): d.Occurrence {",
		"\tconst [first] = occurrences;",
		"\treturn first;",
		"}",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses a dated schedule that could be empty", () => {
	const lists = [
		'(held: readonly d.Occurrence[]): d.Dated["occurrences"] => held',
		'(held: []): d.Dated["occurrences"] => held',
	];
	deepStrictEqual(withoutError(lists, "TS2322"), []);
});
