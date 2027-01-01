import { match, strictEqual } from "node:assert/strict";
import { type SpawnSyncReturns, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));

function command(recipe: string, program: string): string {
	const shown = spawnSync("just", ["--show", recipe], {
		cwd: root,
		encoding: "utf8",
	}).stdout;
	const found = shown.split("\n").find((line) => line.includes(program));
	if (found === undefined) {
		throw new Error(`The ${recipe} recipe runs no ${program} command.`);
	}
	return found.trim();
}

function planted(name: string, content: string): string {
	const path = join(mkdtempSync(join(tmpdir(), "planted files-")), name);
	writeFileSync(path, content);
	return path;
}

function run(
	line: string,
	paths: readonly string[] = [],
	cwd = root,
): SpawnSyncReturns<string> {
	const script = ["-c", `${line} "$@"`, "sh", ...paths];
	return spawnSync("sh", script, { cwd, encoding: "utf8" });
}

test("the spelling gate rejects a planted misspelling", () => {
	const word = ["rec", "ieve"].join("");
	const file = planted("note.txt", `${word}\n`);
	strictEqual(run(command("typos", "    typos"), [file]).status, 2);
});

test("the TOML gate rejects a planted layout", () => {
	const gate = command("toml-format", "taplo format");
	const aligned = planted("planted.toml", "answer = 1\n");
	const spaced = planted("planted.toml", "answer   =   1\n");
	strictEqual(run(gate, [aligned]).status, 0);
	strictEqual(run(gate, [spaced]).status, 1);
});

test("the format gate rejects a planted layout", () => {
	const file = planted("planted.ts", "export const   answer   =   1\n");
	const checked = run(command("lint", "biome check"), [file]);
	match(checked.stdout + checked.stderr, /format/);
	strictEqual(checked.status, 1);
});

test("the secret scan rejects a planted token", () => {
	const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
	const token = ["ghp", alphabet.slice(7, 43)].join("_");
	const folder = dirname(planted("planted.txt", `${token}\n`));
	const scanned = run(command("secrets", "gitleaks dir"), [folder]);
	match(scanned.stderr, /leaks found: 1/);
	strictEqual(scanned.status, 1);
});

test("the audit rejects a planted vulnerable dependency", () => {
	const manifest = { private: true, dependencies: { ws: "8.23.1" } };
	const project = dirname(planted("package.json", JSON.stringify(manifest)));
	strictEqual(run("pnpm install --lockfile-only", [], project).status, 0);
	const audited = run(command("audit", "pnpm audit"), [], project);
	match(audited.stdout, /ws/);
	strictEqual(audited.status, 1);
});
