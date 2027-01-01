import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, property, string } from "fast-check";
import * as domain from "../src/index.ts";

test("line accepts one line of text and returns the same text", () => {
	ok("line" in domain);
	const texts = [
		"冬のクラフトマルシェ",
		"Web標準カンファレンス 2027",
		"𠮷".repeat(200),
	];
	for (const text of texts) {
		deepStrictEqual(domain.line(text), { ok: true, value: text });
	}
});

test("line refuses a text that is no single checked line", () => {
	ok("line" in domain);
	const refused: [string, domain.LineRefusal][] = [
		["", "empty"],
		["𠮷".repeat(201), "too-long"],
		["か\u3099", "not-normalized"],
		["\u3000名前", "outer-space"],
		["名前 ", "outer-space"],
		["\uFEFF名前", "outer-space"],
		["上\n下", "forbidden-character"],
		["上\u2028下", "forbidden-character"],
		["上\t下", "forbidden-character"],
		["上\u202E下", "forbidden-character"],
		["上\uD800下", "forbidden-character"],
	];
	for (const [text, reason] of refused) {
		deepStrictEqual(domain.line(text), { ok: false, reason });
	}
});

test("line returns an accepted text unchanged and in one checked form", async () => {
	ok("line" in domain);
	const check = (text: string): void => {
		const made = domain.line(text);
		if (made.ok) {
			strictEqual(made.value, text);
			strictEqual(text.normalize("NFC").trim(), text);
		}
	};
	await assert(property(string({ unit: "grapheme" }), check));
});
