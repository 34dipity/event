import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import type { Edition, EditionContent } from "@event/application";
import { dayOf, eventId } from "@event/domain";
import { sampleEvents } from "@event/samples";
import * as adapters from "../src/index.ts";
import { accepted, contentOf, copiesOfOneEvent, known } from "./contents.ts";
import { presentFields } from "./present-fields.ts";
import { failureOf, storeOf } from "./stores.ts";

async function storedEdition(content: EditionContent): Promise<Edition> {
	const { read } = storeOf(await adapters.catalogFiles(content));
	return accepted(await adapters.storedCatalog(read).edition("kept"));
}

test("an edition gives back the rows of each month in their order", async () => {
	ok("storedCatalog" in adapters);
	for (const records of [sampleEvents(), copiesOfOneEvent(401)]) {
		const content = contentOf(records);
		const edition = await storedEdition(content);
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

test("an edition without an event gives its time and lists nothing", async () => {
	ok("storedCatalog" in adapters);
	const edition = await storedEdition(contentOf([]));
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
	const { files, read } = storeOf(await adapters.catalogFiles(contentOf([])));
	const [path, bytes] = known([...files][0]);
	files.set(path, bytes.slice(0, -1));
	const answer = adapters.storedCatalog(read).edition("kept");
	strictEqual(await failureOf(answer), `file-damaged ${path}`);
});
