import { deepStrictEqual, match } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

function shown(recipe: string): string {
	return spawnSync("just", ["--show", recipe], { cwd: root, encoding: "utf8" })
		.stdout;
}

function prerequisites(recipe: string): string[] {
	const listed = new RegExp(`^${recipe}:(.*)$`, "m").exec(shown(recipe))?.[1];
	return listed?.trim().split(/\s+/) ?? [];
}

test("check runs every fast gate", () => {
	deepStrictEqual(prerequisites("check"), [
		"toml-format",
		"typos",
		"typecheck",
		"lint",
		"architecture",
		"unused",
		"test",
		"audit",
		"secrets",
		"workflows",
	]);
});

test("every gate that reads the web app writes its route tree first", () => {
	for (const gate of ["typecheck", "lint", "architecture", "unused"]) {
		deepStrictEqual(prerequisites(gate), ["routes"], gate);
	}
});

test("check-sweeps ends the run of every sweep file at a deadline", () => {
	match(
		shown("check-sweeps"),
		/node test\/gates\/deadline\.ts \d+ node --test "packages\/\*\/test\/\*\*\/\*\.sweep\.ts"/,
	);
});

test("check-build tests the built Worker within a time limit", () => {
	match(
		shown("check-build"),
		/node --test --test-timeout=\d+ "apps\/\*\/test\/build\/\*\.test\.ts"/,
	);
});
