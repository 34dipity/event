import { match, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { serveSource } from "./development-site.ts";

const origin = await serveSource();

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
