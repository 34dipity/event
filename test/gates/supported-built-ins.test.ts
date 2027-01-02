import { deepStrictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

function refusedIn(project: string): (string | undefined)[] {
	const check = spawnSync(
		"tsc",
		["--project", `test/gates/fixtures/layers/${project}`, "--noEmit"],
		{ cwd: root, encoding: "utf8" },
	);
	const refusals = check.stdout.matchAll(
		/calls-missing-built-ins\.ts.*: Property '(\w+)' does not exist/g,
	);
	return Array.from(refusals, ([, name]) => name);
}

test("the type check rejects a domain file that calls a function Firefox 114 lacks", () => {
	deepStrictEqual(refusedIn("packages/domain"), ["groupBy", "toSorted"]);
});

test("the type check rejects an adapter that calls a function Firefox 114 lacks", () => {
	deepStrictEqual(refusedIn("packages/adapters"), ["groupBy", "toSorted"]);
});

test("the type check rejects a page that calls a function Firefox 114 lacks", () => {
	deepStrictEqual(refusedIn("apps/web"), ["groupBy", "toSorted"]);
});
