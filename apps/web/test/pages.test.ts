import { match } from "node:assert/strict";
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
