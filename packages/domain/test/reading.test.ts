import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("reading accepts hiragana and the long vowel mark alone", () => {
	ok("reading" in domain);
	const texts = ["ふゆのまるしぇ", "こみっくまーけっと", "ぁ", "ゔぁゖ"];
	for (const text of [...texts, "あ".repeat(200)]) {
		strictEqual(domain.reading(text), text);
	}
	const marked = ["か\u3099", "ふゆ まつり", "ふゆ\n", "ゝ"];
	const others = ["", "フユ", "冬", "ふゆ1", "あ".repeat(201)];
	for (const text of [...marked, ...others]) {
		strictEqual(domain.reading(text), undefined);
	}
});

test("reading accepts 87 characters of the whole code space", () => {
	ok("reading" in domain);
	const points = Array.from({ length: 0x110000 }, (_, point) => point);
	const accepted = points.filter(
		(point) => domain.reading(String.fromCodePoint(point)) !== undefined,
	);
	strictEqual(accepted.length, 87);
	strictEqual(String.fromCodePoint(...accepted.slice(-4)), "ゔゕゖー");
});
