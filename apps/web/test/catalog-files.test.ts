import { deepStrictEqual } from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { serveSource } from "./development-site.ts";

function named(folder: string, text: string): string {
	const digest = createHash("sha256").update(text).digest("hex");
	return `catalog/${folder}${digest}.json`;
}

const pointer = '{"manifest":"invented"}';
const shard = '{"month":"2027-01"}';
const origin = await serveSource({
	"catalog/current.json": pointer,
	[named("shards/", shard)]: shard,
});

async function answerFor(key: string): Promise<unknown> {
	const answer = await fetch(`${origin}/${key}`);
	return {
		status: answer.status,
		lifetime: answer.headers.get("cache-control"),
		type: answer.headers.get("content-type"),
		body: await answer.text(),
	};
}

test("no cache keeps the answer for a missing file of the catalog", async () => {
	deepStrictEqual(await answerFor(named("shards/", "missing")), {
		status: 404,
		lifetime: "no-store",
		type: null,
		body: "",
	});
});

test("the server reads the pointer of the catalog from its bucket", async () => {
	deepStrictEqual(await answerFor("catalog/current.json"), {
		status: 200,
		lifetime: "max-age=30, s-maxage=30",
		type: "application/json",
		body: pointer,
	});
});

test("a browser keeps a file that its content names for 30 days", async () => {
	deepStrictEqual(await answerFor(named("shards/", shard)), {
		status: 200,
		lifetime: "max-age=2592000, s-maxage=86400, immutable",
		type: "application/json",
		body: shard,
	});
});
