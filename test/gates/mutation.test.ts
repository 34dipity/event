import {
	deepStrictEqual,
	doesNotMatch,
	match,
	ok,
	strictEqual,
} from "node:assert/strict";
import { type SpawnSyncReturns, spawnSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CAMPAIGN, field, unproven } from "./mutation-report.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
const source = "export const one = 1;\n";
const sources = new Map([["a.ts", source]]);

function resultOf(text: string, ...statuses: readonly string[]): object {
	const location = { start: { line: 3, column: 1 } };
	const mutatorName = "Regex";
	const mutants = statuses.map((status) => ({ mutatorName, status, location }));
	return { source: text, mutants };
}

function reportOf(...statuses: readonly string[]): object {
	return { files: { "a.ts": resultOf(source, ...statuses) } };
}

function setting(...names: readonly string[]): unknown {
	const text = readFileSync(join(root, "stryker.config.json"), "utf8");
	return names.reduce<unknown>(field, JSON.parse(text));
}

test("the campaign mutates the sources that the report check expects", () => {
	deepStrictEqual(setting("mutate"), [CAMPAIGN]);
});

test("the campaign leaves out the samples and no other source", () => {
	const sourcesOf = (name: string): string[] =>
		globSync(`packages/${name}/src/**/*.ts`, { cwd: root });
	const samples = sourcesOf("samples");
	ok(samples.length > 0);
	const covered = [...globSync(CAMPAIGN, { cwd: root }), ...samples];
	deepStrictEqual(covered.sort(), sourcesOf("*").sort());
});

test("the campaign runs every fast test except those of the compiler", () => {
	const patterns = setting("tap", "testFiles");
	ok(Array.isArray(patterns));
	const run = patterns.flatMap((each) => globSync(String(each), { cwd: root }));
	const fast = globSync("packages/*/test/**/*.test.ts", { cwd: root });
	const compiler = fast.filter((file) =>
		readFileSync(join(root, file), "utf8").includes('from "./type-check.ts"'),
	);
	ok(compiler.length > 0);
	const expected = fast.filter((file) => !compiler.includes(file));
	deepStrictEqual(run.sort(), expected.sort());
});

test("no package holds a loop that a mutant could make endless", () => {
	const counted = /\bwhile \(|\bfor \((?!const )/;
	match("for (let day = 0; day < 9; day += 1) {", counted);
	match("do { day += 1; } while (day < 9);", counted);
	doesNotMatch("for (const day of days) {", counted);
	for (const file of globSync(CAMPAIGN, { cwd: root })) {
		doesNotMatch(readFileSync(join(root, file), "utf8"), counted, file);
	}
});

test("the campaign draws the values of every property from one seed", () => {
	const file = "./packages/domain/test/fixed-seed.ts";
	const config = readFileSync(join(root, "stryker.config.json"), "utf8");
	ok(config.includes(`"--import",\n\t\t\t"${file}"`));
	const show = [
		'import { readConfigureGlobal } from "fast-check";',
		"console.log(readConfigureGlobal());",
	].join("\n");
	const flags = ["--import", join(root, file), "--input-type=module"];
	const seedOf = (env: NodeJS.ProcessEnv): string =>
		spawnSync("node", [...flags, "--eval", show], {
			cwd: join(root, "packages/domain"),
			encoding: "utf8",
			env: { ...process.env, ...env },
		}).stdout;
	match(seedOf({ PROPERTY_SEED: undefined }), /seed: 20270101,/);
	match(seedOf({ PROPERTY_SEED: "424242" }), /seed: 424242,/);
});

test("the report check accepts killed mutants alone", () => {
	deepStrictEqual(unproven(reportOf("Killed", "Killed"), sources), []);
	const others = ["Survived", "NoCoverage", "Timeout", "RuntimeError"];
	for (const status of [...others, "CompileError", "Ignored", "Pending"]) {
		const left = unproven(reportOf("Killed", status), sources);
		deepStrictEqual(left, [`a.ts:3 Regex ${status}`]);
	}
});

test("the report check rejects logic without a mutant", () => {
	const left = ["a.ts holds logic and no mutant"];
	deepStrictEqual(unproven(reportOf(), sources), left);
	deepStrictEqual(unproven({}, sources), left);
	const plain = [
		'export { one } from "./a.ts";\n',
		'export type { A } from "./a.ts";\n',
		'export * from "./a.ts";\n',
		'export * as a from "./a.ts";\n',
		'import type { A } from "./a.ts";\nexport type B = A;\n',
	];
	for (const text of [...plain, plain.join("")]) {
		deepStrictEqual(unproven({}, new Map([["b.ts", text]])), []);
	}
});

test("the report check rejects the report of another source", () => {
	const edited = new Map([["a.ts", `${source}export const two = 2;\n`]]);
	const left = ["a.ts differs from the source that the campaign mutated"];
	deepStrictEqual(unproven(reportOf("Killed"), edited), left);
});

test("the report check rejects an empty list of sources", () => {
	const left = ["the campaign has no source file"];
	deepStrictEqual(unproven(reportOf("Killed"), new Map()), left);
});

test("the report command judges the named file or every package", () => {
	const named = "packages/domain/src/result.ts";
	const text = readFileSync(join(root, named), "utf8");
	const path = join(mkdtempSync(join(tmpdir(), "report-")), "planted.json");
	const judge = (
		status: string,
		...only: string[]
	): SpawnSyncReturns<string> => {
		const report = { files: { [named]: resultOf(text, status) } };
		writeFileSync(path, JSON.stringify(report));
		const line = ["test/gates/mutation-report.ts", path, ...only];
		return spawnSync("node", line, { cwd: root, encoding: "utf8" });
	};
	strictEqual(judge("Killed", named).status, 0);
	const late = judge("Timeout", named);
	strictEqual(late.status, 1);
	match(late.stderr, /^packages\/domain\/src\/result\.ts:3 Regex Timeout$/m);
	const whole = judge("Killed");
	strictEqual(whole.status, 1);
	match(whole.stderr, /^packages\/domain\/src\/calendar\.ts holds logic/m);
	match(whole.stderr, /^packages\/application\/src\/today\.ts holds logic/m);
});
