import { ok } from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import { test } from "node:test";
import { firstViewBytes } from "./first-view.ts";

const script = randomBytes(300_000);
const page =
	'<link rel="icon" href="/missing.png"><link rel="modulepreload" href="/app.js">';

test("firstViewBytes counts a script that the page preloads", async () => {
	const server = createServer((request, response) => {
		response.end(request.url === "/app.js" ? script : page);
	});
	try {
		await once(server.listen(0, "127.0.0.1"), "listening");
		const address = server.address();
		ok(typeof address === "object" && address !== null);
		const bytes = await firstViewBytes(
			new URL(`http://127.0.0.1:${address.port}/`),
		);
		ok(bytes > 300_000 && bytes < 310_000, `The page weighs ${bytes} bytes.`);
	} finally {
		server.closeAllConnections();
		server.close();
	}
});
