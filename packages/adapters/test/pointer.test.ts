import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";
import { catalogOver, failureOf, storeOf } from "./stores.ts";

function failureFor(pointer: string): Promise<string> {
	const store = storeOf({ texts: new Map(), pointer });
	return failureOf(catalogOver(store).edition("kept"));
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
});

test("a pointer leads to its manifest and may carry other fields", async () => {
	ok("storedCatalog" in adapters);
	const path = `manifests/${"0123456789abcdef".repeat(4)}.json`;
	const texts = [
		`{"format":1,"manifest":"${path}"}`,
		` {"note":"a", "manifest":"${path}", "format":1.0}\n`,
	];
	for (const text of texts) {
		strictEqual(await failureFor(text), `file-missing ${path}`, text);
	}
});

test("a pointer of another form is damaged", async () => {
	ok("storedCatalog" in adapters);
	const digits = "0123456789abcdef".repeat(4);
	const texts = [
		"",
		"{",
		"null",
		"1",
		'"current"',
		"[]",
		"{}",
		'{"format":1}',
		'{"format":1,"manifest":null}',
		'{"format":1,"manifest":1}',
		`{"manifest":"manifests/${digits}.json"}`,
		`{"format":null,"manifest":"manifests/${digits}.json"}`,
		`{"format":"1","manifest":"manifests/${digits}.json"}`,
		`{"format":true,"manifest":"manifests/${digits}.json"}`,
		`{"format":1,"manifest":["manifests/${digits}.json"]}`,
		`{"format":1,"manifest":"manifests/${digits}0.json"}`,
		`{"format":1,"manifest":"manifests/${digits.slice(1)}.json"}`,
		`{"format":1,"manifest":"manifests/${digits.slice(1)}g.json"}`,
		`{"format":1,"manifest":"manifests/${digits.slice(1)}A.json"}`,
		`{"format":1,"manifest":"manifests/${digits.slice(1)}/.json"}`,
		`{"format":1,"manifest":"manifests/${digits.slice(1)}:.json"}`,
		`{"format":1,"manifest":"manifests/${digits.slice(1)}\`.json"}`,
		`{"format":1,"manifest":"manifest/${digits}.json"}`,
		`{"format":1,"manifest":"/manifests/${digits}.json"}`,
		`{"format":1,"manifest":"manifests${digits}.json"}`,
		`{"format":1,"manifest":"shards/${digits}.json"}`,
		`{"format":1,"manifest":"manifests/${digits}-json"}`,
		`{"format":1,"manifest":"manifests/${digits}.json5"}`,
		`{"format":1,"manifest":"manifests/${digits}.json\\n"}`,
		`{"format":1,"manifest":"manifests/${digits}"}`,
	];
	for (const text of texts) {
		strictEqual(await failureFor(text), "file-damaged current.json", text);
	}
});
