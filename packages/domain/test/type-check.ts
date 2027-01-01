import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const domain = fileURLToPath(
	new URL("../src/index.ts", import.meta.url),
);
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
	files: ["copy.ts"],
};

export function check(lines: readonly string[]): string {
	const project = mkdtempSync(join(tmpdir(), "branded-copy-"));
	try {
		writeFileSync(join(project, "tsconfig.json"), JSON.stringify(config));
		writeFileSync(join(project, "copy.ts"), lines.join("\n"));
		const run = spawnSync("tsc", ["--project", project], { encoding: "utf8" });
		return `${run.status} ${run.stdout}${run.stderr}`;
	} finally {
		rmSync(project, { recursive: true });
	}
}

export function withoutError(
	functions: readonly string[],
	code: string,
): string[] {
	const result = check([
		`import type * as d from ${JSON.stringify(domain)};`,
		...functions.map((text, place) => `export const f${place} = ${text};`),
	]);
	const errors = [...result.matchAll(/\((\d+),\d+\): error (TS\d+)/g)];
	const refused = errors.filter((found) => found[2] === code);
	const lines = refused.map((found) => Number(found[1]));
	return functions.filter((_, place) => !lines.includes(place + 2));
}

export type Part = readonly [fact: string, part: string, ...plain: string[]];

export function acceptedPlainValues(parts: readonly Part[]): string[] {
	const functions = parts.flatMap(([fact, part, ...values]) =>
		values.map((plain) => `(held: ${plain}): ${fact}["${part}"] => held`),
	);
	return withoutError(functions, "TS2322");
}

export function acceptedOmissions(parts: readonly Part[]): string[] {
	const functions = parts.map(
		([fact, part]) => `(held: Omit<${fact}, "${part}">): ${fact} => held`,
	);
	return withoutError(functions, "TS2741");
}
