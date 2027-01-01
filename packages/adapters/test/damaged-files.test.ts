import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { eventId } from "@event/domain";
import * as adapters from "../src/index.ts";
import { contentOf, copiesOfOneEvent, known } from "./contents.ts";
import {
	type Bytes,
	bytesOf,
	catalogOver,
	failureOf,
	pathIn,
	type Store,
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
