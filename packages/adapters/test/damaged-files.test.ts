import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { eventId } from "@event/domain";
import * as adapters from "../src/index.ts";
import { contentOf, copiesOfOneEvent, known } from "./contents.ts";
import { hashNamed } from "./expected-files.ts";
import {
	type Bytes,
	bytesOf,
	catalogOver,
	failureOf,
	keptEdition,
	pathIn,
	pathsIn,
	type Store,
	storeOf,
	storeWith,
} from "./stores.ts";

async function failuresOfAVisit(store: Store): Promise<string> {
	const answer = await catalogOver(store).edition("kept");
	if (!answer.ok) {
		return `${answer.reason.kind} ${answer.reason.file}`;
	}
	const edition = answer.value;
	const failures = [
		await failureOf(edition.rows(known(edition.months[0]))),
		await failureOf(edition.event(known(eventId("000000000000")))),
	];
	return failures.filter((each) => each !== "no failure").join(" ");
}

function withAnotherByte(bytes: Bytes, place: number): Bytes {
	return bytes.map((byte, at) => (at === place ? byte ^ 1 : byte));
}

test("a file with other bytes than its name promises is damaged", async () => {
	ok("storedCatalog" in adapters);
	const content = contentOf(copiesOfOneEvent(1));
	strictEqual(await failuresOfAVisit(await storeWith(content)), "");
	for (const kind of ["manifests", "shards", "index", "events"]) {
		const store = await storeWith(content);
		const path = pathIn(store, kind);
		const bytes = known(store.files.get(path));
		const damaged = [
			withAnotherByte(bytes, 0),
			withAnotherByte(bytes, bytes.length >> 1),
			withAnotherByte(bytes, bytes.length - 1),
			bytes.slice(0, -1),
			bytes.slice(0, 0),
			bytesOf(`${new TextDecoder().decode(bytes)} `),
		];
		for (const others of damaged) {
			store.files.set(path, others);
			strictEqual(await failuresOfAVisit(store), `file-damaged ${path}`);
		}
	}
});

test("a file is damaged when one digit of its name differs", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const path = pathIn(store, "manifests");
	const bytes = known(store.files.get(path));
	for (const place of Array(64).keys()) {
		const at = "manifests/".length + place;
		const digit = path[at] === "0" ? "1" : "0";
		const manifest = `${path.slice(0, at)}${digit}${path.slice(at + 1)}`;
		store.files.set(manifest, bytes);
		const pointer = JSON.stringify({ format: 1, manifest });
		store.files.set("current.json", bytesOf(pointer));
		strictEqual(await failuresOfAVisit(store), `file-damaged ${manifest}`);
	}
});

test("one other byte in the pointer never gives an edition", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const manifest = pathIn(store, "manifests");
	const bytes = known(store.files.get("current.json"));
	for (const place of bytes.keys()) {
		store.files.set("current.json", withAnotherByte(bytes, place));
		const failure = await failuresOfAVisit(store);
		ok(/^[a-z]+-[a-z]+ (?:current|manifests\/.{64})\.json$/.test(failure));
		ok(!failure.endsWith(manifest));
	}
});

test("a file that the store does not hold is missing", async () => {
	ok("storedCatalog" in adapters);
	for (const kind of ["current", "manifests", "shards", "index", "events"]) {
		const store = await storeWith(contentOf(copiesOfOneEvent(1)));
		const path = pathIn(store, kind);
		store.files.delete(path);
		strictEqual(await failuresOfAVisit(store), `file-missing ${path}`);
	}
});

test("a file without JSON is damaged even under the hash of its bytes", async () => {
	ok("storedCatalog" in adapters);
	const manifest = hashNamed("manifests/", "{");
	const pointer = JSON.stringify({ format: 1, manifest });
	const store = storeOf({ texts: new Map([[manifest, "{"]]), pointer });
	strictEqual(await failuresOfAVisit(store), `file-damaged ${manifest}`);
});

test("the first shard that fails is the result of its month", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf(copiesOfOneEvent(401)));
	const [first, second, third] = pathsIn(store, "shards");
	const edition = await keptEdition(store);
	const month = known(edition.months[0]);
	store.files.delete(known(third));
	strictEqual(await failureOf(edition.rows(month)), `file-missing ${third}`);
	store.files.set(known(second), bytesOf("[]"));
	strictEqual(await failureOf(edition.rows(month)), `file-damaged ${second}`);
	store.silent.set(known(first), new Error("The network is down."));
	strictEqual(await failureOf(edition.rows(month)), `unreachable ${first}`);
});

test("a failed read keeps nothing, so the next one succeeds", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf(copiesOfOneEvent(1)));
	const edition = await keptEdition(store);
	const month = known(edition.months[0]);
	const event = known(eventId("000000000000"));
	const requests = [
		["shards", () => edition.rows(month)],
		["index", () => edition.event(event)],
		["events", () => edition.event(event)],
	] as const;
	for (const [kind, request] of requests) {
		const path = pathIn(store, kind);
		const cause = new Error("The network is down.");
		store.silent.set(path, cause);
		const reason = { kind: "unreachable", file: path, cause };
		deepStrictEqual(await request(), { ok: false, reason });
		store.silent.clear();
		ok((await request()).ok);
	}
});
