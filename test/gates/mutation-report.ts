import { globSync, readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

export const CAMPAIGN = "packages/!(samples)/src/**/*.ts";
const EXPORTED_AGAIN = /^export (?:\*(?: as \w+)?|\{[^}]*\}) from "[^"]+";$/gm;

function holdsLogic(source: string): boolean {
	const code = stripTypeScriptTypes(source).replace(EXPORTED_AGAIN, "");
	return code.trim() !== "";
}

export function field(value: unknown, name: string): unknown {
	return typeof value === "object" && value !== null
		? Reflect.get(value, name)
		: undefined;
}

function described(file: string, mutant: unknown): string {
	const line = field(field(field(mutant, "location"), "start"), "line");
	const place = [file, line].join(":");
	const parts = [place, field(mutant, "mutatorName"), field(mutant, "status")];
	return parts.join(" ");
}

function left(result: unknown, file: string, source: string): string[] {
	const mutants = field(result, "mutants");
	if (!Array.isArray(mutants) || mutants.length === 0) {
		return holdsLogic(source) ? [`${file} holds logic and no mutant`] : [];
	}
	if (field(result, "source") !== source) {
		return [`${file} differs from the source that the campaign mutated`];
	}
	return mutants
		.filter((mutant: unknown) => field(mutant, "status") !== "Killed")
		.map((mutant: unknown) => described(file, mutant));
}

export function unproven(
	report: unknown,
	sources: ReadonlyMap<string, string>,
): string[] {
	if (sources.size === 0) {
		return ["the campaign has no source file"];
	}
	const files = field(report, "files");
	return [...sources].flatMap(([file, source]) =>
		left(field(files, file), file, source),
	);
}

function textOf(file: string): [string, string] {
	return [file, readFileSync(file, "utf8")];
}

if (import.meta.main) {
	const [path = "", ...named] = process.argv.slice(2);
	const files = named.length > 0 ? named : globSync(CAMPAIGN);
	const report: unknown = JSON.parse(readFileSync(path, "utf8"));
	const reasons = unproven(report, new Map(files.map(textOf)));
	process.stderr.write(reasons.map((reason) => `${reason}\n`).join(""));
	process.exitCode = reasons.length > 0 ? 1 : 0;
}
