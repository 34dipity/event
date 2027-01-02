import { match, ok, strictEqual } from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { serveBuiltSite } from "./built-site.ts";
import { firstViewBytes } from "./first-view.ts";

const pointer = '{"manifest":"invented"}';
const origin = await serveBuiltSite({ "catalog/current.json": pointer });

test("the built Worker reads the catalog from its bucket", async () => {
	const response = await fetch(`${origin}/catalog/current.json`);
	const lifetime = response.headers.get("cache-control");
	strictEqual(lifetime, "max-age=30, s-maxage=30");
	strictEqual(await response.text(), pointer);
});

test("the built Worker renders the first page", async () => {
	const response = await fetch(origin);
	strictEqual(response.status, 200);
	match(
		response.headers.get("content-type") ?? "",
		/^text\/html; charset=utf-8$/i,
	);
	match(
		await response.text(),
		/<html lang="ja">.*<time datetime="\d{4}-\d{2}-\d{2}">/is,
	);
});

test("the built page links a style sheet with both color schemes", async () => {
	const page = await fetch(origin);
	const href = /<link rel="stylesheet" href="([^"]+)"/.exec(
		await page.text(),
	)?.[1];
	ok(href !== undefined, "The page links no style sheet.");
	const sheet = await fetch(new URL(href, origin));
	strictEqual(sheet.status, 200);
	const rules = await sheet.text();
	match(rules, /(?<!\{):root\{[^}]*--color-paper:#fff;/);
	match(
		rules,
		/@media \(prefers-color-scheme:dark\)\{:root\{[^}]*--color-paper:#000;/,
	);
	match(rules, /background-color:var\(--color-paper\)/);
});

test("the first view transfers at most 200 kB", async () => {
	const bytes = await firstViewBytes(new URL(origin));
	ok(bytes <= 200_000, `The first view transfers ${bytes} bytes.`);
});

test("the build memoizes a component with React Compiler", async () => {
	const assets = new URL(
		"../../.cloudflare/output/v1/workers/default/assets/assets/",
		import.meta.url,
	);
	const scripts = await Promise.all(
		(await readdir(assets))
			.filter((name) => name.endsWith(".js"))
			.map((name) => readFile(new URL(name, assets), "utf8")),
	);
	const compares = /\]===Symbol\.for\(.react\.memo_cache_sentinel.\)/;
	ok(scripts.some((script) => compares.test(script)));
});
