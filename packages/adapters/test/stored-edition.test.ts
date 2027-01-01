import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { dayOf, eventId } from "@event/domain";
import * as adapters from "../src/index.ts";
import { accepted, contentOf, known } from "./contents.ts";
import { failureOf, storeOf } from "./stores.ts";

test("an edition without an event gives its time and lists nothing", async () => {
	ok("storedCatalog" in adapters);
	const { read } = storeOf(await adapters.catalogFiles(contentOf([])));
	const answer = await adapters.storedCatalog(read).edition("kept");
	const edition = accepted(answer);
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
