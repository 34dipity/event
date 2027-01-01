import { match, strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = new URL("../../", import.meta.url);
const configuration = fileURLToPath(new URL("knip.json", root));

test("the unused-code check accepts the workspace", () => {
	const knip = spawnSync("just", ["unused"], { cwd: root, encoding: "utf8" });
	strictEqual(knip.status, 0, knip.stdout + knip.stderr);
});

test("the unused-code check rejects a file that nothing imports", () => {
	const knip = spawnSync(
		"knip",
		["--directory", "test/gates/fixtures/layers", "--config", configuration],
		{ cwd: root, encoding: "utf8" },
	);
	strictEqual(knip.status, 1, knip.stderr);
	match(knip.stdout, /Unused files.*packages\/domain\/src\/calls-fetch\.ts/s);
});
