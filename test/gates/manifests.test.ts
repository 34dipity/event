import { deepStrictEqual } from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const exact = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

type Pin = readonly [name: string, version: string];

function strings(value: unknown): Pin[] {
	if (typeof value !== "object" || value === null) {
		return [];
	}
	return Object.entries(value).filter(
		(entry): entry is [string, string] => typeof entry[1] === "string",
	);
}

function pins(manifest: string): Pin[] {
	const parsed: unknown = JSON.parse(manifest);
	if (typeof parsed !== "object" || parsed === null) {
		return [];
	}
	return ["dependencies", "devDependencies"].flatMap((field) =>
		strings(Reflect.get(parsed, field)),
	);
}

function workspace(): Pin[][] {
	const manifests = ["package.json", "{apps,packages}/*/package.json"];
	return globSync(manifests, { cwd: root }).map((path) =>
		pins(readFileSync(join(root, path), "utf8")),
	);
}

function loose(declared: readonly Pin[]): string[] {
	return declared
		.filter(([, version]) => !version.startsWith("workspace:"))
		.filter(([, version]) => !exact.test(version))
		.map(([name]) => name);
}

function split(manifests: readonly (readonly Pin[])[]): string[] {
	const versions = new Map<string, Set<string>>();
	for (const [name, version] of manifests.flat()) {
		versions.set(name, (versions.get(name) ?? new Set<string>()).add(version));
	}
	return [...versions]
		.filter(([, seen]) => seen.size > 1)
		.map(([name]) => name);
}

test("the manifests pin an exact version of every registry dependency", () => {
	deepStrictEqual(loose(workspace().flat()), []);
});

test("the exact version check rejects a planted range and a catalog reference", () => {
	const planted = pins(
		'{"dependencies":{"left":"^1.0.0","right":"catalog:","kept":"1.0.0"}}',
	);
	deepStrictEqual(loose(planted), ["left", "right"]);
});

test("the manifests name one version of each dependency", () => {
	deepStrictEqual(split(workspace()), []);
});

test("the single version check rejects a planted second version", () => {
	const first = pins('{"dependencies":{"left":"1.0.0"}}');
	const second = pins('{"devDependencies":{"left":"1.0.1"}}');
	deepStrictEqual(split([first, second]), ["left"]);
});
