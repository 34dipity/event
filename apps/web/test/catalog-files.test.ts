import { deepStrictEqual } from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { serveSource } from "./development-site.ts";

function named(start: string, text: string): string {
	const digest = createHash("sha256").update(text).digest("hex");
	return `catalog/${start}${digest}.json`;
}

const pointer = '{"manifest":"invented"}';
const content = '{"month":"2027-01"}';
const shard = named("shards/", content);
const event = named("events/0123456789ab-", content);
const strays = [
	"catalog/notes.json",
	"catalog/shards/january.json",
	named("", content),
	named("shards/2027/", content),
	named("shards/january_", content),
	`catalog/${shard}`,
	`${shard}.txt`,
	shard.replace(/.\.json$/, ".json"),
	shard.replace(".json", "0.json"),
];
const origin = await serveSource({
	...Object.fromEntries([shard, event, ...strays].map((key) => [key, content])),
	"catalog/current.json": pointer,
});
const missing = { status: 404, lifetime: "no-store", type: null, body: "" };
const kept = {
	status: 200,
	lifetime: "max-age=2592000, s-maxage=86400, immutable",
	type: "application/json",
	body: content,
};

async function answerFor(key: string, method = "GET"): Promise<unknown> {
	const answer = await fetch(`${origin}/${key}`, { method });
	return {
		status: answer.status,
		lifetime: answer.headers.get("cache-control"),
		type: answer.headers.get("content-type"),
		body: await answer.text(),
	};
}

test("no cache keeps the answer for a missing file of the catalog", async () => {
	deepStrictEqual(await answerFor(named("shards/", "missing")), missing);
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
	deepStrictEqual(await answerFor(shard), kept);
	deepStrictEqual(await answerFor(event), kept);
});

test("the server hides each file whose name has another form", async () => {
	for (const stray of strays) {
		deepStrictEqual(await answerFor(stray), missing, stray);
	}
});

test("a HEAD request for a file of the catalog gets its headers alone", async () => {
	deepStrictEqual(await answerFor(shard, "HEAD"), { ...kept, body: "" });
});
