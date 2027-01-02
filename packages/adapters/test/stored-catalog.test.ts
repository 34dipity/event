import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";
import { accepted, contentOf } from "./contents.ts";
import {
	bytesOf,
	catalogOver,
	clockFrom,
	failureOf,
	KEEP_FOR,
	publish,
	storeWith,
} from "./stores.ts";

const START = 1_000_000;

test("a catalog names its pointer when the store does not give it", async () => {
	ok("storedCatalog" in adapters);
	const cause = new Error("The network is down.");
	const stores: readonly (readonly [adapters.ReadFile, object])[] = [
		[async () => undefined, { kind: "file-missing", cause: undefined }],
		[() => Promise.reject(cause), { kind: "unreachable", cause }],
		[
			() => {
				throw cause;
			},
			{ kind: "unreachable", cause },
		],
	];
	for (const [read, expected] of stores) {
		const catalog = adapters.storedCatalog(read, clockFrom(START), KEEP_FOR);
		deepStrictEqual(await catalog.edition("kept"), {
			ok: false,
			reason: { file: "current.json", ...expected },
		});
	}
});

test("a catalog reads its pointer again when the given time is over", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const clock = clockFrom(START);
	const catalog = catalogOver(store, clock);
	const edition = accepted(await catalog.edition("kept"));
	strictEqual(store.readsSinceLastTime(), "current manifests");
	const steps = [
		[0, ""],
		[59_999, ""],
		[60_000, "current"],
		[119_999, ""],
		[120_000, "current"],
		[60_001, ""],
		[60_000, "current"],
	] as const;
	for (const [passed, reads] of steps) {
		clock.time = START + passed;
		ok(accepted(await catalog.edition("kept")) === edition);
		strictEqual(store.readsSinceLastTime(), reads);
	}
});

test("the newest edition always costs a read of the pointer", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([], 1));
	const clock = clockFrom(START);
	const catalog = catalogOver(store, clock);
	const steps = [
		[1, 0, "newest", 1, "current manifests"],
		[2, 1, "kept", 1, ""],
		[2, 1, "newest", 2, "current manifests"],
		[2, 2, "newest", 2, "current"],
		[3, 60_001, "kept", 2, ""],
		[3, 60_002, "kept", 3, "current manifests"],
	] as const;
	for (const [published, passed, wanted, expected, reads] of steps) {
		await publish(store, contentOf([], published));
		clock.time = START + passed;
		const edition = accepted(await catalog.edition(wanted));
		strictEqual(edition.publishedAt, expected);
		strictEqual(store.readsSinceLastTime(), reads);
	}
});

test("two requests at one time both read the store and both succeed", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const catalog = catalogOver(store);
	const answers = [catalog.edition("kept"), catalog.edition("kept")];
	for (const answer of await Promise.all(answers)) {
		strictEqual(accepted(answer).publishedAt, 1_798_761_600_000);
	}
	const reads = "current current manifests manifests";
	strictEqual(store.readsSinceLastTime(), reads);
});

test("a kept edition hides no failure that the store states", async () => {
	ok("storedCatalog" in adapters);
	const manifest = `manifests/${"0".repeat(64)}.json`;
	const pointers = [
		[undefined, "file-missing current.json"],
		["{}", "file-damaged current.json"],
		['{"format":2}', "format-unknown current.json"],
		[JSON.stringify({ format: 1, manifest }), `file-missing ${manifest}`],
	] as const;
	for (const [pointer, expected] of pointers) {
		const store = await storeWith(contentOf([]));
		const clock = clockFrom(START);
		const catalog = catalogOver(store, clock);
		await catalog.edition("kept");
		store.files.delete("current.json");
		if (pointer !== undefined) {
			store.files.set("current.json", bytesOf(pointer));
		}
		clock.time = START + 60_000;
		strictEqual(await failureOf(catalog.edition("kept")), expected);
		strictEqual(await failureOf(catalog.edition("newest")), expected);
	}
});

test("a catalog follows its pointer to another edition", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([], 1));
	const clock = clockFrom(START);
	const catalog = catalogOver(store, clock);
	const steps = [
		[1, 0, 1, "current manifests"],
		[2, 59_999, 1, ""],
		[2, 60_000, 2, "current manifests"],
		[3, 119_999, 2, ""],
		[3, 120_000, 3, "current manifests"],
		[3, 180_000, 3, "current"],
	] as const;
	for (const [published, passed, expected, reads] of steps) {
		await publish(store, contentOf([], published));
		clock.time = START + passed;
		const edition = accepted(await catalog.edition("kept"));
		strictEqual(edition.publishedAt, expected);
		strictEqual(store.readsSinceLastTime(), reads);
	}
});
