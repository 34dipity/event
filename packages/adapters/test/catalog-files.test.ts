import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { type EditionContent, editionContent } from "@event/application";
import { type EventRecord, instant } from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";
import * as adapters from "../src/index.ts";
import { expectedFiles } from "./expected-files.ts";

function contentOf(records: readonly EventRecord[]): EditionContent {
	const nineOnNewYearsDay = instant(1_798_761_600_000);
	ok(nineOnNewYearsDay !== undefined);
	const made = editionContent(records, sampleAreas(), nineOnNewYearsDay);
	ok(made.ok);
	return made.value;
}

test("an edition becomes files that their own hashes name", async () => {
	ok("catalogFiles" in adapters);
	const content = contentOf(sampleEvents());
	const { texts } = await adapters.catalogFiles(content);
	deepStrictEqual(texts, expectedFiles(content));
});
