import { match, ok, strictEqual } from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createBuilder, type PreviewServer, preview } from "vite";
import { firstViewBytes } from "./first-view.ts";

const root = fileURLToPath(new URL("../../", import.meta.url));
let server: PreviewServer | undefined;
let origin = "";

before(async () => {
	const builder = await createBuilder({ root, logLevel: "silent" });
	await builder.buildApp();
	server = await preview({
		root,
		logLevel: "silent",
		preview: { host: "127.0.0.1", port: 0 },
	});
	const address = server.httpServer.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The preview server has no TCP address.");
	}
	origin = `http://127.0.0.1:${address.port}`;
});

after(async () => {
	await server?.close();
});

test("the built Worker renders the first page", async () => {
	const response = await fetch(origin);
	strictEqual(response.status, 200);
	match(
		await response.text(),
		/<html lang="ja">.*<time datetime="\d{4}-\d{2}-\d{2}">/is,
	);
});

test("the built page links a style sheet that sets the reading layout", async () => {
	const page = await fetch(origin);
	const href = /<link rel="stylesheet" href="([^"]+)"/.exec(
		await page.text(),
	)?.[1];
	ok(href !== undefined, "The page links no style sheet.");
	const sheet = await fetch(new URL(href, origin));
	strictEqual(sheet.status, 200);
	match(await sheet.text(), /line-height:1\.75/);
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
