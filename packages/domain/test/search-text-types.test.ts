import { strictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const domain = fileURLToPath(new URL("../src/index.ts", import.meta.url));
const base = fileURLToPath(
	new URL("../../../tsconfig.base.json", import.meta.url),
);
const config = {
	extends: base,
	compilerOptions: {
		composite: false,
		emitDeclarationOnly: false,
		noEmit: true,
		rootDir: "/",
	},
	files: ["functions.ts"],
};

function check(functions: readonly string[]): string {
	const project = mkdtempSync(join(tmpdir(), "search-text-types-"));
	const lines = [
		`import type * as d from ${JSON.stringify(domain)};`,
		...functions.map((text, place) => `export const f${place} = ${text};`),
	];
	try {
		writeFileSync(join(project, "tsconfig.json"), JSON.stringify(config));
		writeFileSync(join(project, "functions.ts"), lines.join("\n"));
		const run = spawnSync("tsc", ["--project", project], { encoding: "utf8" });
		return `${run.status} ${run.stdout}${run.stderr}`;
	} finally {
		rmSync(project, { recursive: true });
	}
}

test("the type check refuses a plain value as a fold, as a search text, and as words", () => {
	const result = check([
		"(text: string): d.FoldedText => text",
		"(line: d.Line): d.FoldedText => line",
		"(texts: { anywhere: string; fromStart: string }): d.SearchText => texts",
		"(text: d.SearchText): d.SearchText => ({ ...text, anywhere: '' })",
		"(words: string[]): Parameters<typeof d.findsEvery>[1] => words",
	]);
	const errors = [...result.matchAll(/functions\.ts\((\d+),\d+\): error/g)];
	strictEqual(errors.map(([, line]) => line).join(" "), "2 3 4 5 6");
});

test("the type check accepts a fold as plain text and keywords as words", () => {
	const result = check([
		"(fold: d.FoldedText): string => fold",
		"(words: ReturnType<typeof d.keywords>): Parameters<typeof d.findsEvery>[1] => words",
		"(text: ReturnType<typeof d.searchText>): Parameters<typeof d.findsEvery>[0] => text",
	]);
	strictEqual(result, "0 ");
});
