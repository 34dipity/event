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

function planned(...call: string[]): string[] {
	const line = ["--dry-run", ...call];
	const plan = spawnSync("just", line, { cwd: root, encoding: "utf8" });
	return plan.stderr.split("\n").flatMap((each) => each.trim() || []);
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

test("mutation judges the report of every package that it mutated", () => {
	match(shown("mutation"), /^# .* of the packages, or of the named files\.$/m);
	const judge =
		"node test/gates/mutation-report.ts reports/mutation/mutation.json";
	deepStrictEqual(planned("mutation"), ["stryker run", judge]);
	deepStrictEqual(planned("mutation", "a.ts", "b.ts"), [
		"stryker run --mutate a.ts,b.ts",
		`${judge} a.ts b.ts`,
	]);
});

test("check-browsers ends the run in every engine at a deadline", () => {
	match(
		shown("check-browsers"),
		/^check-browsers \+\$BROWSERS="chromium firefox webkit":$/m,
	);
	match(
		planned("check-browsers").join("\n"),
		/^node test\/gates\/deadline\.ts \d+ node --test --test-timeout=\d+ "apps\/\*\/test\/browser\/\*\.test\.ts"$/,
	);
});

test("check-release adds every heavy check to the fast gates", () => {
	deepStrictEqual(prerequisites("check-release"), [
		"check",
		"check-build",
		"check-browsers",
		"check-sweeps",
		"mutation",
	]);
});

test("check-build tests the built Worker within a time limit", () => {
	match(
		shown("check-build"),
		/node --test --test-timeout=\d+ "apps\/\*\/test\/build\/\*\.test\.ts"/,
	);
});
