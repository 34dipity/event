import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";
import { accepted, contentOf } from "./contents.ts";
import {
	catalogOver,
	clockFrom,
	failureOf,
	KEEP_FOR,
	pathsIn,
	publish,
	storeWith,
} from "./stores.ts";

const SILENCE = new Error("The network is down.");

test("the kept edition serves for the given time once more in silence", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([], 1));
	const clock = clockFrom(0);
	const catalog = catalogOver(store, clock);
	const edition = accepted(await catalog.edition("kept"));
	await publish(store, contentOf([], 2));
	store.silent.set("current.json", SILENCE);
	store.readsSinceLastTime();
	const steps = [
		[60_000, "current"],
		[119_999, ""],
		[120_000, "current"],
	] as const;
	for (const [time, reads] of steps) {
		clock.time = time;
		const answer = await catalog.edition("kept");
		ok(answer.ok);
		ok(answer.value === edition);
		strictEqual(store.readsSinceLastTime(), reads);
	}
	store.silent.clear();
	clock.time = 180_000;
	strictEqual(accepted(await catalog.edition("kept")).publishedAt, 2);
});

test("the time of an edition starts before the store answers", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const clock = clockFrom(0);
	const slow: adapters.ReadFile = (path) => {
		clock.time += 10_000;
		return store.read(path);
	};
	const catalog = adapters.storedCatalog(slow, clock, KEEP_FOR);
	await catalog.edition("kept");
	strictEqual(store.readsSinceLastTime(), "current manifests");
	store.silent.set("current.json", SILENCE);
	const steps = [
		[59_999, ""],
		[60_000, "current"],
		[119_999, ""],
		[120_000, "current"],
	] as const;
	for (const [time, reads] of steps) {
		clock.time = time;
		ok((await catalog.edition("kept")).ok);
		strictEqual(store.readsSinceLastTime(), reads);
	}
});

test("a silent manifest lets the kept edition serve as well", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([], 1));
	const clock = clockFrom(0);
	const catalog = catalogOver(store, clock);
	const edition = accepted(await catalog.edition("kept"));
	await publish(store, contentOf([], 2));
	for (const path of pathsIn(store, "manifests")) {
		store.silent.set(path, SILENCE);
	}
	store.readsSinceLastTime();
	clock.time = 60_000;
	ok(accepted(await catalog.edition("kept")) === edition);
	strictEqual(store.readsSinceLastTime(), "current manifests");
});

test("the newest edition is never the kept one of a silent store", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const catalog = catalogOver(store);
	const edition = accepted(await catalog.edition("kept"));
	store.silent.set("current.json", SILENCE);
	store.readsSinceLastTime();
	deepStrictEqual(await catalog.edition("newest"), {
		ok: false,
		reason: { kind: "unreachable", file: "current.json", cause: SILENCE },
	});
	strictEqual(store.readsSinceLastTime(), "current");
	ok(accepted(await catalog.edition("kept")) === edition);
	strictEqual(store.readsSinceLastTime(), "");
});

test("a catalog without a kept edition reports a silent store", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const catalog = catalogOver(store);
	store.silent.set("current.json", SILENCE);
	const failure = "unreachable current.json";
	strictEqual(await failureOf(catalog.edition("kept")), failure);
	strictEqual(await failureOf(catalog.edition("newest")), failure);
	store.silent.clear();
	strictEqual(await failureOf(catalog.edition("kept")), "no failure");
});

test("a late silence serves the edition that another request kept meanwhile", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([], 1));
	const clock = clockFrom(0);
	const slow: Promise<undefined>[] = [];
	const catalog = adapters.storedCatalog(
		(path) => slow.shift() ?? store.read(path),
		clock,
		KEEP_FOR,
	);
	await catalog.edition("kept");
	await publish(store, contentOf([], 2));
	clock.time = 60_000;
	const { promise, reject } = Promise.withResolvers<undefined>();
	slow.push(promise);
	const late = catalog.edition("kept");
	const quick = accepted(await catalog.edition("kept"));
	strictEqual(quick.publishedAt, 2);
	reject(SILENCE);
	ok(accepted(await late) === quick);
});
