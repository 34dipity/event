import { deepStrictEqual, ok } from "node:assert/strict";
import { mkdtempDisposable } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Miniflare } from "miniflare";
import { createServer, type InlineConfig } from "vite";
import cloudflare from "../cloudflare.config.ts";
import * as vite from "../vite.config.ts";

const root = fileURLToPath(new URL("../", import.meta.url));

async function serveSource(options: InlineConfig = {}): Promise<string> {
	const server = await createServer({
		...options,
		root,
		logLevel: "silent",
		server: { host: "127.0.0.1", port: 0 },
	});
	after(() => server.close());
	await server.listen();
	const address = server.httpServer?.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The development server has no TCP address.");
	}
	return `http://127.0.0.1:${address.port}`;
}

async function fillBucket(
	state: string,
	files: Readonly<Record<string, string>>,
): Promise<void> {
	const { name, compatibilityDate, env } = cloudflare.worker;
	const empty = { type: "esm", contents: "export default {}" } as const;
	const manifest = { mainModule: "empty.js", modules: { "empty.js": empty } };
	const simulator = new Miniflare({
		enableDevRegistry: false,
		resourcePersistencePath: join(state, "v3"),
		workers: [{ config: { name, compatibilityDate, env, manifest } }],
	});
	const bucket = await simulator.getR2Bucket("CATALOG");
	for (const [key, text] of Object.entries(files)) {
		await bucket.put(key, text);
	}
	await simulator.dispose();
}

async function answerFor(address: string): Promise<unknown> {
	const answer = await fetch(address);
	return {
		status: answer.status,
		lifetime: answer.headers.get("cache-control"),
		type: answer.headers.get("content-type"),
		body: await answer.text(),
	};
}

const origin = await serveSource();

test("no cache keeps the answer for a missing file of the catalog", async () => {
	deepStrictEqual(await answerFor(`${origin}/catalog/current.json`), {
		status: 404,
		lifetime: "no-store",
		type: null,
		body: "",
	});
});

test("the server reads the pointer of the catalog from its bucket", async () => {
	ok("site" in vite, "The configuration takes no directory for the state.");
	await using state = await mkdtempDisposable(join(tmpdir(), "event-state-"));
	const body = '{"manifest":"invented"}';
	await fillBucket(state.path, { "catalog/current.json": body });
	const filled = await serveSource({
		...vite.site(state.path),
		configFile: false,
		cacheDir: join(state.path, "vite"),
	});
	deepStrictEqual(await answerFor(`${filled}/catalog/current.json`), {
		status: 200,
		lifetime: "max-age=30, s-maxage=30",
		type: "application/json",
		body,
	});
});
