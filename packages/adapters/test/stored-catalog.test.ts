import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";
import { accepted, contentOf } from "./contents.ts";
import { catalogOver, clockFrom, KEEP_FOR, storeWith } from "./stores.ts";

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

test("a catalog keeps its edition until the given time is over", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf([]));
	const clock = clockFrom(START);
	const catalog = catalogOver(store, clock);
	const steps = [
		[0, "current manifests"],
		[59_999, ""],
		[60_000, "current manifests"],
		[119_999, ""],
		[120_000, "current manifests"],
		[60_001, ""],
		[60_000, "current manifests"],
	] as const;
	for (const [passed, reads] of steps) {
		clock.time = START + passed;
		const edition = accepted(await catalog.edition("kept"));
		strictEqual(edition.publishedAt, 1_798_761_600_000);
		strictEqual(store.readsSinceLastTime(), reads);
	}
});
