import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

function checkPlantedDefects(project = "packages/domain"): string {
	const check = spawnSync(
		"tsc",
		["--project", `test/gates/fixtures/layers/${project}`, "--noEmit"],
		{ cwd: root, encoding: "utf8" },
	);
	strictEqual(check.status, 2, check.stderr);
	return check.stdout;
}

test("the type check accepts the workspace", () => {
	const check = spawnSync("just", ["typecheck"], {
		cwd: root,
		encoding: "utf8",
	});
	strictEqual(check.status, 0, check.stdout + check.stderr);
});

test("the type check rejects a network call in the domain", () => {
	match(
		checkPlantedDefects(),
		/calls-fetch\.ts\(2,9\): error TS2304: Cannot find name 'fetch'/,
	);
});

test("the type check rejects a domain file that reaches into the adapters", () => {
	match(checkPlantedDefects(), /imports-adapters\.ts\(1,29\): error TS6307/);
});

test("the type check rejects a package the domain does not declare", () => {
	match(
		checkPlantedDefects(),
		/imports-undeclared-package\.ts\(1,29\): error TS2307/,
	);
});

test("the type check rejects a document in the code with bindings", () => {
	match(
		checkPlantedDefects("apps/web/worker"),
		/reads-document\.ts\(1,22\): error TS2584: Cannot find name 'document'/,
	);
});
