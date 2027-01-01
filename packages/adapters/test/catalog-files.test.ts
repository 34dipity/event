import { deepStrictEqual, ok } from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { type EditionContent, editionContent } from "@event/application";
import { type EventRecord, instant } from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";
import * as adapters from "../src/index.ts";

function contentOf(records: readonly EventRecord[]): EditionContent {
	const nineOnNewYearsDay = instant(1_798_761_600_000);
	ok(nineOnNewYearsDay !== undefined);
	const made = editionContent(records, sampleAreas(), nineOnNewYearsDay);
	ok(made.ok);
	return made.value;
}

function hashNamed(start: string, text: string): string {
	return `${start}${createHash("sha256").update(text).digest("hex")}.json`;
}

test("each document of an edition becomes a file that its hash names", async () => {
	ok("catalogFiles" in adapters);
	const content = contentOf(sampleEvents());
	const { texts } = await adapters.catalogFiles(content);
	const documents = content.documents.map((document) => {
		const text = JSON.stringify(document);
		return [hashNamed(`events/${document.record.id}-`, text), text];
	});
	deepStrictEqual(
		[...texts].filter(([path]) => path.startsWith("events/")),
		documents,
	);
});
