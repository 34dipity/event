import { deepStrictEqual } from "node:assert/strict";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer, type InlineConfig } from "vite";
import { site } from "../vite.config.ts";
import { localState } from "./local-site.ts";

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
	const body = '{"manifest":"invented"}';
	await using state = await localState({ "catalog/current.json": body });
	const filled = await serveSource({
		...site(state.path),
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
