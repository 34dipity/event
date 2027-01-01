import { deepStrictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

function prerequisites(recipe: string): string[] {
	const shown = spawnSync("just", ["--show", recipe], {
		cwd: root,
		encoding: "utf8",
	});
	const listed = new RegExp(`^${recipe}:(.*)$`, "m").exec(shown.stdout)?.[1];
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
	]);
});

test("every gate that reads the web app writes its route tree first", () => {
	for (const gate of ["typecheck", "lint", "unused"]) {
		deepStrictEqual(prerequisites(gate), ["routes"], gate);
	}
});
