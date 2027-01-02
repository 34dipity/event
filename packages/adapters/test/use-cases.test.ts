import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { rowsWithin, showEvent } from "@event/application";
import * as domain from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";
import * as adapters from "../src/index.ts";
import { accepted, contentOf, copiesOfOneEvent, known } from "./contents.ts";
import { presentFields } from "./present-fields.ts";
import {
	catalogOver,
	failureOf,
	keptEdition,
	pathIn,
	publish,
	storeWith,
} from "./stores.ts";

test("each view shows the same entries from the files as from the records", async () => {
	ok("storedCatalog" in adapters);
	const edition = await keptEdition(await storeWith(contentOf(sampleEvents())));
	const written = sampleEvents().map((record) =>
		accepted(domain.rowOf(record, sampleAreas())),
	);
	const first = known(domain.dayOf({ year: 2027, month: 1, day: 10 }));
	const last = known(domain.dayOf({ year: 2027, month: 2, day: 28 }));
	const range = { first, last };
	const held = accepted(await rowsWithin(edition, range));
	const views = [
		(rows: readonly domain.Row[]) => domain.dailyEntries(rows, range),
		(rows: readonly domain.Row[]) => domain.runningEntries(rows, range),
		(rows: readonly domain.Row[]) => domain.changedEntries(rows, range),
	];
	for (const view of views) {
		const entries = view(held);
		ok(entries.length > 0);
		deepStrictEqual(presentFields(entries), presentFields(view(written)));
	}
});

test("a request starts over with the newest edition when a file is gone", async () => {
	ok("storedCatalog" in adapters);
	const exhibition = known(sampleEvents()[0]);
	const store = await storeWith(contentOf(sampleEvents()));
	const catalog = catalogOver(store);
	await catalog.edition("kept");
	store.files.clear();
	await publish(store, contentOf([exhibition]));
	store.readsSinceLastTime();
	const event = accepted(await showEvent(catalog, exhibition.id));
	strictEqual(event.kind, "document");
	const reads = "index current manifests index events";
	strictEqual(store.readsSinceLastTime(), reads);
});

test("a request fails when the newest edition lacks the file as well", async () => {
	ok("storedCatalog" in adapters);
	const store = await storeWith(contentOf(copiesOfOneEvent(1)));
	const catalog = catalogOver(store);
	const part = pathIn(store, "index");
	store.files.delete(part);
	const answer = showEvent(catalog, known(domain.eventId("000000000000")));
	strictEqual(await failureOf(answer), `file-missing ${part}`);
	const reads = "current manifests index current index";
	strictEqual(store.readsSinceLastTime(), reads);
});
