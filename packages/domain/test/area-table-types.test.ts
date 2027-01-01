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
	["d.NamedArea", "area", "string", "undefined"],
	["d.NamedArea", "name", "string", "undefined"],
];

const PLAIN_VALUES = [
	"(held: readonly d.NamedArea[]): d.AreaTable => held",
	"(held: string): Parameters<typeof d.areaPath>[0] => held",
	"(held: d.NamedArea[]): Parameters<typeof d.areaPath>[1] => held",
];

test("the type check accepts a table of areas as a plain list", () => {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		"export const list = (held: d.AreaTable): readonly d.NamedArea[] => held;",
	]);
	strictEqual(result, "0 ");
});

test("the type check refuses plain values as named areas and as a table", () => {
	deepStrictEqual(acceptedPlainValues(PARTS), []);
	deepStrictEqual(acceptedOmissions(PARTS), []);
	deepStrictEqual(withoutError(PLAIN_VALUES, "TS2322"), []);
});

test("the type check finds a prefecture in every path of an area", () => {
	const result = check([
		`import { type Area, type AreaTable, areaPath, type Line } from ${JSON.stringify(domain)};`,
		"export function prefecture(area: Area, table: AreaTable): Line | undefined {",
		"\tconst path = areaPath(area, table);",
		"\treturn path === undefined ? undefined : path[0].name;",
		"}",
	]);
	strictEqual(result, "0 ");
});
