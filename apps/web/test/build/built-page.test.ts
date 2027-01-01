import { match, strictEqual } from "node:assert/strict";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createBuilder, type PreviewServer, preview } from "vite";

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
