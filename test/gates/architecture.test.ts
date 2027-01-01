import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
const plantedDefects = new URL("fixtures/layers/", import.meta.url);
const rules = fileURLToPath(new URL(".dependency-cruiser.json", root));

function cruisePlantedDefects(): string {
	const cruise = spawnSync("depcruise", ["--config", rules, "packages"], {
		cwd: plantedDefects,
		encoding: "utf8",
	});
	strictEqual(cruise.status, 3, cruise.stderr);
	return cruise.stdout;
}

test("the dependency rules accept the workspace", () => {
	const cruise = spawnSync("just", ["architecture"], {
		cwd: root,
		encoding: "utf8",
	});
	strictEqual(cruise.status, 0, cruise.stdout + cruise.stderr);
});

test("the dependency rules reject a domain file that imports the adapters", () => {
	match(
		cruisePlantedDefects(),
		/domain-depends-on-nothing: packages\/domain\/src\/imports-adapters\.ts → packages\/adapters\/src\/index\.ts/,
	);
});

test("the dependency rules reject an import that does not resolve", () => {
	match(
		cruisePlantedDefects(),
		/no-unresolvable-imports: packages\/domain\/src\/imports-undeclared-package\.ts → @event\/adapters/,
	);
});
