import { strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const root = new URL("../../", import.meta.url);

function errorsWith(library: string, project: string): string {
	const check = spawnSync(
		"tsc",
		["--project", project, "--noEmit", "--lib", library],
		{ cwd: root, encoding: "utf8" },
	);
	return check.stdout + check.stderr;
}

test("the domain compiles with the library of ES2022", () => {
	strictEqual(errorsWith("es2022", "packages/domain"), "");
});

test("the application compiles with the library of ES2022", () => {
	strictEqual(errorsWith("es2022", "packages/application"), "");
});

test("the adapters compile with the library of ES2022", () => {
	strictEqual(errorsWith("es2022,webworker", "packages/adapters"), "");
});
