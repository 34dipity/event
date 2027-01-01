import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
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

test("mutation judges the report of the campaign that it ran", () => {
	const judge =
		"node test/gates/mutation-report.ts reports/mutation/mutation.json";
	deepStrictEqual(planned("mutation"), ["stryker run", judge]);
	deepStrictEqual(planned("mutation", "a.ts", "b.ts"), [
		"stryker run --mutate a.ts,b.ts",
		`${judge} a.ts b.ts`,
	]);
});

test("check-mutation runs the campaign after a change of its inputs", () => {
	const env = { ...process.env, JUST_DRY_RUN: "true" };
	const starts = (base: string): boolean => {
		const line = ["-c", planned("check-mutation", base).join("\n")];
		const run = spawnSync("sh", line, { cwd: root, encoding: "utf8", env });
		return run.stderr.includes("stryker run");
	};
	const history = ["rev-list", "--max-parents=0", "HEAD"];
	const first = spawnSync("git", history, { cwd: root, encoding: "utf8" });
	strictEqual(starts("HEAD"), false);
	strictEqual(starts(first.stdout.trim()), true);
	strictEqual(starts("a-missing-branch"), true);
});

test("check-mutation watches files that exist", () => {
	const [line = ""] = planned("check-mutation", "HEAD");
	const inputs = / -- (.+) \|\| /.exec(line)?.[1]?.split(" ") ?? [];
	ok(inputs.includes("packages/domain"));
	deepStrictEqual(
		inputs.filter((input) => !existsSync(new URL(input, root))),
		[],
	);
});

test("check-build tests the built Worker within a time limit", () => {
	match(
		shown("check-build"),
		/node --test --test-timeout=\d+ "apps\/\*\/test\/build\/\*\.test\.ts"/,
	);
});
