import { strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { check, domain } from "./type-check.ts";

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
