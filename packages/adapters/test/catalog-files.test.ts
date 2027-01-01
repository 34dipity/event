import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { type EventFields, eventRecord, type Line, line } from "@event/domain";
import { sampleEvents } from "@event/samples";
import { assert, asyncProperty, shuffledSubarray } from "fast-check";
import * as adapters from "../src/index.ts";
import { accepted, contentOf, copiesOfOneEvent, known } from "./contents.ts";
import { expectedFiles, hashNamed } from "./expected-files.ts";

test("an edition becomes files that their own hashes name", async () => {
	ok("catalogFiles" in adapters);
	const content = contentOf(sampleEvents());
	const { texts } = await adapters.catalogFiles(content);
	deepStrictEqual(texts, expectedFiles(content));
});

test("an edition without an event is a manifest that lists nothing", async () => {
	ok("catalogFiles" in adapters);
	const { texts } = await adapters.catalogFiles(contentOf([]));
	const manifest =
		'{"publishedAt":1798761600000,"months":[],"areas":[],"index":{}}';
	deepStrictEqual([...texts], [[hashNamed("manifests/", manifest), manifest]]);
});

test("the pointer names its format and the manifest of the edition", async () => {
	ok("POINTER_PATH" in adapters);
	strictEqual(adapters.POINTER_PATH, "current.json");
	const { texts, pointer } = await adapters.catalogFiles(contentOf([]));
	const [manifest] = texts.keys();
	strictEqual(pointer, `{"format":1,"manifest":"${manifest}"}`);
});

function shardsIn(texts: ReadonlyMap<string, string>): string[] {
	return [...texts.keys()].filter((path) => path.startsWith("shards/")).sort();
}

test("a shard holds at most 200 rows in the order of the month", async () => {
	ok("catalogFiles" in adapters);
	const months = [
		[1, [1]],
		[200, [200]],
		[201, [200, 201]],
		[400, [200, 400]],
		[401, [200, 400, 401]],
	] as const;
	for (const [count, ends] of months) {
		const content = contentOf(copiesOfOneEvent(count));
		const { texts } = await adapters.catalogFiles(content);
		deepStrictEqual(shardsIn(texts), shardsIn(expectedFiles(content, ends)));
	}
});

function irregularLine(seed: string): Line {
	const digest = createHash("sha256").update(seed).digest();
	const ideographs = Array.from(digest, (byte) => 0x4e00 + byte);
	return accepted(line(String.fromCodePoint(...ideographs)));
}

test("a full shard of long texts stays below 150 KB after gzip", async () => {
	ok("catalogFiles" in adapters);
	const records = copiesOfOneEvent(200).map((record) => {
		const fields: EventFields = record;
		const name = irregularLine(`name of ${record.id}`);
		const aliases = ["first", "second", "third", "fourth"].map((place) =>
			irregularLine(`${place} alias of ${record.id}`),
		);
		return accepted(eventRecord({ ...fields, name, aliases }));
	});
	const { texts } = await adapters.catalogFiles(contentOf(records));
	const [path, ...others] = shardsIn(texts);
	deepStrictEqual(others, []);
	const shard = Buffer.from(known(texts.get(known(path))));
	ok(shard.length > 150_000);
	ok(gzipSync(shard).length < 150_000);
});

test("the order of the records changes no byte of the files", async () => {
	ok("catalogFiles" in adapters);
	const events = sampleEvents();
	const expected = await adapters.catalogFiles(contentOf(events));
	const orders = shuffledSubarray([...events], { minLength: events.length });
	const same = asyncProperty(orders, async (records) => {
		deepStrictEqual(await adapters.catalogFiles(contentOf(records)), expected);
	});
	await assert(same);
});

test("an edition with one changed record shares every other file", async () => {
	ok("catalogFiles" in adapters);
	const [exhibition, ...others] = sampleEvents();
	const fields: EventFields = known(exhibition);
	const changedLine = accepted(line("火曜日は夜も開きます"));
	const changes = [
		[{ hoursNote: changedLine }, "events index manifests"],
		[{ name: changedLine }, "events index manifests shards shards"],
	] as const;
	const earlier = await adapters.catalogFiles(contentOf(sampleEvents()));
	for (const [change, expected] of changes) {
		const changed = accepted(eventRecord({ ...fields, ...change }));
		const content = contentOf([changed, ...others]);
		const { texts } = await adapters.catalogFiles(content);
		const added = [...texts.keys()].filter((path) => !earlier.texts.has(path));
		const kinds = added.map((path) => path.replace(/\/.*$/, "")).sort();
		strictEqual(kinds.join(" "), expected);
		strictEqual(texts.size, earlier.texts.size);
	}
});
