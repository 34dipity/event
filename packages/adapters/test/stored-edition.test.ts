import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { dayOf, eventId } from "@event/domain";
import { sampleEvents } from "@event/samples";
import * as adapters from "../src/index.ts";
import { accepted, contentOf, copiesOfOneEvent, known } from "./contents.ts";
import { hashNamed } from "./expected-files.ts";
import { presentFields } from "./present-fields.ts";
import {
	failureOf,
	keptEdition,
	pathIn,
	storeOf,
	storeWith,
} from "./stores.ts";

test("an edition gives back the rows of each month in their order", async () => {
	ok("storedCatalog" in adapters);
	for (const records of [sampleEvents(), copiesOfOneEvent(401)]) {
		const content = contentOf(records);
		const edition = await keptEdition(await storeWith(content));
		deepStrictEqual(edition.areas, content.areas);
		strictEqual(edition.months.length, content.months.length);
		for (const [place, { first, rows }] of content.months.entries()) {
			strictEqual(edition.months[place], first);
			const held = accepted(await edition.rows(first));
			strictEqual(held.length, rows.length);
			for (const [at, row] of rows.entries()) {
				deepStrictEqual(held[at], presentFields(row));
			}
		}
	}
});

test("an edition reads the shards of each month once", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf(sampleEvents()));
	const edition = await keptEdition(store);
	strictEqual(store.readsSinceLastTime(), "current manifests");
	const [january, february] = edition.months;
	const steps = [
		[january, "shards"],
		[january, ""],
		[february, "shards"],
		[january, ""],
		[february, ""],
	] as const;
	for (const [month, reads] of steps) {
		ok(accepted(await edition.rows(known(month))).length > 0);
		strictEqual(store.readsSinceLastTime(), reads);
	}
});

test("an edition reads a month again after a failure and for a request beside", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf(copiesOfOneEvent(1)));
	const edition = await keptEdition(store);
	const month = known(edition.months[0]);
	const shard = pathIn(store, "shards");
	const bytes = known(store.files.get(shard));
	store.files.delete(shard);
	strictEqual(await failureOf(edition.rows(month)), `file-missing ${shard}`);
	store.files.set(shard, bytes);
	store.readsSinceLastTime();
	const answers = [edition.rows(month), edition.rows(month)];
	for (const answer of await Promise.all(answers)) {
		strictEqual(accepted(answer).length, 1);
	}
	strictEqual(store.readsSinceLastTime(), "shards shards");
});

test("an edition gives back each document and knows no other event", async () => {
	ok("storedCatalog" in adapters);
	const content = contentOf(sampleEvents());
	const edition = await keptEdition(await storeWith(content));
	for (const document of content.documents) {
		const event = accepted(await edition.event(document.record.id));
		const expected = { kind: "document", document: presentFields(document) };
		deepStrictEqual(event, expected);
	}
	for (const id of ["k00000000000", "a00000000000"]) {
		const event = accepted(await edition.event(known(eventId(id))));
		deepStrictEqual(event, { kind: "unknown" });
	}
});

test("an edition reads a part of its index once and keeps no document", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf(sampleEvents()));
	const edition = await keptEdition(store);
	store.readsSinceLastTime();
	const steps = [
		["k3v9x0m2p7qd", "index events"],
		["k3v9x0m2p7qd", "events"],
		["k8d2y5jq1stb", "events"],
		["r5b0g9k4ydwj", "index events"],
		["k3v9x0m2p7qd", "events"],
		["k00000000000", ""],
		["a00000000000", ""],
	] as const;
	for (const [id, reads] of steps) {
		accepted(await edition.event(known(eventId(id))));
		strictEqual(store.readsSinceLastTime(), reads);
	}
});

test("an edition tells a replaced event from a withdrawn one", async () => {
	ok("storedCatalog" in adapters);
	const part =
		'{"a00000000000":{"kind":"replaced","by":"k3v9x0m2p7qd"},"a00000000001":{"kind":"withdrawn"}}';
	const index = hashNamed("index/", part);
	const manifest = `{"publishedAt":0,"months":[],"areas":[],"index":{"a":"${index}"}}`;
	const path = hashNamed("manifests/", manifest);
	const store = storeOf({
		texts: new Map([
			[index, part],
			[path, manifest],
		]),
		pointer: `{"format":1,"manifest":"${path}"}`,
	});
	const edition = await keptEdition(store);
	const events = [
		["a00000000000", { kind: "replaced", by: "k3v9x0m2p7qd" }],
		["a00000000001", { kind: "withdrawn" }],
		["a00000000002", { kind: "unknown" }],
	] as const;
	for (const [id, expected] of events) {
		const event = accepted(await edition.event(known(eventId(id))));
		deepStrictEqual(event, expected);
	}
	strictEqual(store.readsSinceLastTime(), "current manifests index");
});

test("an edition without an event gives its time and lists nothing", async () => {
	ok("storedCatalog" in adapters);
	const edition = await keptEdition(await storeWith(contentOf([])));
	strictEqual(edition.publishedAt, 1_798_761_600_000);
	deepStrictEqual(edition.months, []);
	deepStrictEqual(edition.areas, []);
	const month = known(dayOf({ year: 2027, month: 1, day: 1 }));
	deepStrictEqual(await edition.rows(month), { ok: true, value: [] });
	const event = await edition.event(known(eventId("k3v9x0m2p7qd")));
	deepStrictEqual(event, { ok: true, value: { kind: "unknown" } });
});

test("a manifest with other bytes than its name promises is damaged", async () => {
	ok("storedCatalog" in adapters);
	const { files, read } = await storeWith(contentOf([]));
	const [path, bytes] = known([...files][0]);
	files.set(path, bytes.slice(0, -1));
	const answer = adapters.storedCatalog(read).edition("kept");
	strictEqual(await failureOf(answer), `file-damaged ${path}`);
});
