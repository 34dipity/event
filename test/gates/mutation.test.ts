import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import { unproven } from "./mutation-report.ts";

const source = "export const one = 1;\n";
const sources = new Map([["a.ts", source]]);

function reportOf(...statuses: readonly string[]): object {
	const location = { start: { line: 3, column: 1 } };
	const mutants = statuses.map((status) => ({
		mutatorName: "Regex",
		status,
		location,
	}));
	return { files: { "a.ts": { source, mutants } } };
}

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
