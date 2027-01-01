import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

function lintPlantedDefects(): string {
	const lint = spawnSync(
		"oxlint",
		["--no-ignore=config", "--format=unix", "test/gates/fixtures/layers"],
		{ cwd: root, encoding: "utf8" },
	);
	strictEqual(lint.status, 1, lint.stderr);
	return lint.stdout;
}

test("the lint accepts the workspace", () => {
	const lint = spawnSync("just", ["lint"], { cwd: root, encoding: "utf8" });
	strictEqual(lint.status, 0, lint.stdout + lint.stderr);
});

test("the lint rejects a clock read in the domain", () => {
	match(lintPlantedDefects(), /reads-clock\.ts:2:9: .*no-restricted-globals/);
});

test("the lint rejects a frame without a sandbox in a component", () => {
	match(
		lintPlantedDefects(),
		/frame-without-sandbox\.tsx:2:10: .*iframe-missing-sandbox/,
	);
});

test("the lint rejects randomness in the domain", () => {
	match(
		lintPlantedDefects(),
		/uses-randomness\.ts:2:9: .*no-restricted-properties/,
	);
});

test("the lint rejects a type assertion in another file of the adapters", () => {
	match(
		lintPlantedDefects(),
		/asserts-a-type\.ts:2:9: .*consistent-type-assertions/,
	);
});
