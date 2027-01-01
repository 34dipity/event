import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

test("a catalog names its pointer when the store does not give it", async () => {
	ok("storedCatalog" in adapters);
	const empty = adapters.storedCatalog(async () => undefined);
	deepStrictEqual(await empty.edition("kept"), {
		ok: false,
		reason: { kind: "file-missing", file: "current.json", cause: undefined },
	});
	const cause = new Error("The network is down.");
	const silentStores: readonly adapters.ReadFile[] = [
		() => Promise.reject(cause),
		() => {
			throw cause;
		},
	];
	for (const read of silentStores) {
		deepStrictEqual(await adapters.storedCatalog(read).edition("kept"), {
			ok: false,
			reason: { kind: "unreachable", file: "current.json", cause },
		});
	}
});
