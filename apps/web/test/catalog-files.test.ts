import { deepStrictEqual } from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));

async function serveSource(): Promise<string> {
	const server = await createServer({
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

const origin = await serveSource();

test("no cache keeps the answer for a missing file of the catalog", async () => {
	const answer = await fetch(`${origin}/catalog/current.json`);
	deepStrictEqual(
		{
			status: answer.status,
			lifetime: answer.headers.get("cache-control"),
			body: await answer.text(),
		},
		{ status: 404, lifetime: "no-store", body: "" },
	);
});
