import { strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

test("the lint accepts the workspace", () => {
	const lint = spawnSync("just", ["lint"], { cwd: root, encoding: "utf8" });
	strictEqual(lint.status, 0, lint.stdout + lint.stderr);
});
