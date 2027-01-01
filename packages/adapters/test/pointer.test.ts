import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

async function failureFor(pointer: string): Promise<string> {
	const bytes = Uint8Array.from(new TextEncoder().encode(pointer));
	const catalog = adapters.storedCatalog(async () => bytes.buffer);
	const answer = await catalog.edition("kept");
	return answer.ok
		? "no failure"
		: `${answer.reason.kind} ${answer.reason.file}`;
}

test("a pointer of another format is unknown whatever it holds", async () => {
	ok("storedCatalog" in adapters);
	const texts = [
		'{"format":2}',
		'{"format":0,"manifest":null}',
		'{"format":1.5,"manifest":"manifests/a.json"}',
		'{"edition":"editions/a.cbor","format":-1}',
		`{"format":2,"manifest":"manifests/${"0".repeat(64)}.json"}`,
	];
	for (const text of texts) {
		strictEqual(await failureFor(text), "format-unknown current.json", text);
	}
	strictEqual(await failureFor('{"format":1}'), "file-damaged current.json");
});
