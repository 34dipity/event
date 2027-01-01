import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);
const fixtures = "test/gates/fixtures/workflows";

function workflows(...paths: string[]): {
	status: number | null;
	output: string;
} {
	const gate = spawnSync("just", ["workflows", ...paths], {
		cwd: root,
		encoding: "utf8",
	});
	return { status: gate.status, output: gate.stdout + gate.stderr };
}

test("the hosted checks run every check recipe", () => {
	const hosted = readFileSync(
		new URL(".github/workflows/checks.yml", root),
		"utf8",
	);
	for (const recipe of [
		"check",
		"check-build",
		"check-sweeps",
		'check-mutation "origin/\\$GITHUB_BASE_REF"',
	]) {
		match(hosted, new RegExp(`^ +run: mise x -- just ${recipe}$`, "m"));
	}
});

test("the workflow gate accepts the workflows of the repository", () => {
	strictEqual(workflows().status, 0);
});

test("the workflow gate rejects an action that a tag pins", () => {
	const { status, output } = workflows(`${fixtures}/tag-pinned-action.yml`);
	match(output, /unpinned-uses/);
	strictEqual(status, 14);
});

test("the workflow gate rejects the output of a step that is missing", () => {
	const { status, output } = workflows(`${fixtures}/undefined-step.yml`);
	match(output, /property "missing" is not defined/);
	strictEqual(status, 1);
});
