import { match, ok, strictEqual } from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer, type ViteDevServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
let server: ViteDevServer | undefined;
let origin = "";

before(async () => {
	server = await createServer({
		root,
		logLevel: "silent",
		server: { host: "127.0.0.1", port: 0 },
	});
	await server.listen();
	const address = server.httpServer?.address();
	if (typeof address !== "object" || address === null) {
		throw new Error("The development server has no TCP address.");
	}
	origin = `http://127.0.0.1:${address.port}`;
});

after(async () => {
	await server?.close();
});

test("the server renders the first page as a document in Japanese", async () => {
	const response = await fetch(origin);
	match(await response.text(), /<html lang="ja">/);
});

test("the server answers only GET and HEAD requests", async () => {
	const written = await fetch(origin, { method: "POST" });
	strictEqual(written.status, 405);
	strictEqual(written.headers.get("allow"), "GET, HEAD");
	const head = await fetch(origin, { method: "HEAD" });
	strictEqual(head.status, 200);
	strictEqual(await head.text(), "");
});

test("the first page shows the current date in Japan", async () => {
	const earliest = Temporal.Now.plainDateISO("Asia/Tokyo").toString();
	const response = await fetch(origin);
	const latest = Temporal.Now.plainDateISO("Asia/Tokyo").toString();
	const shown = /<time datetime="([^"]+)">/i.exec(await response.text())?.[1];
	strictEqual(response.status, 200);
	ok(shown === earliest || shown === latest, `The page shows ${shown}.`);
});
