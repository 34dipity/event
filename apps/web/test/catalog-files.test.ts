import { deepStrictEqual } from "node:assert/strict";
import { test } from "node:test";
import { serveSource } from "./development-site.ts";

async function answerFor(origin: string): Promise<unknown> {
	const answer = await fetch(`${origin}/catalog/current.json`);
	return {
		status: answer.status,
		lifetime: answer.headers.get("cache-control"),
		type: answer.headers.get("content-type"),
		body: await answer.text(),
	};
}

test("no cache keeps the answer for a missing file of the catalog", async () => {
	deepStrictEqual(await answerFor(await serveSource()), {
		status: 404,
		lifetime: "no-store",
		type: null,
		body: "",
	});
});

test("the server reads the pointer of the catalog from its bucket", async () => {
	const body = '{"manifest":"invented"}';
	const origin = await serveSource({ "catalog/current.json": body });
	deepStrictEqual(await answerFor(origin), {
		status: 200,
		lifetime: "max-age=30, s-maxage=30",
		type: "application/json",
		body,
	});
});
