import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, property, string } from "fast-check";
import * as domain from "../src/index.ts";
import { FORBIDDEN, isForbidden } from "./forbidden-characters.ts";

test("line accepts one line of text and returns the same text", () => {
	ok("line" in domain);
	const texts = [
		"冬のクラフトマルシェ",
		"Web標準カンファレンス 2027",
		"𠮷".repeat(200),
		"あ".repeat(200),
		"①㈱Ａｶﾞ",
		"葛\u{E0100}城市",
		"\u{1F468}\u200D\u{1F469}\u200D\u{1F467} \u2764\uFE0F",
		"\u2764\uFE0F\u200D\u{1F525}",
		"1\uFE0F\u20E3",
		"Café Ōsaka",
		"\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u0645",
		"東京\u3000冬",
		"\uFA11",
		"\uE000",
		"\uFF9E",
		"\u{1F3FB}",
		"\u0378",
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
		["あ".repeat(201), "too-long"],
		["葛\u{E0100}".repeat(101), "too-long"],
		["か\u3099", "not-normalized"],
		[`${"a".repeat(150)}か\u3099`, "not-normalized"],
		["\uFA19社", "not-normalized"],
		["上\n下", "forbidden-character"],
		["\u3000名前", "blank-edge"],
		["\u3099か", "orphan-mark"],
	];
	for (const [text, reason] of refused) {
		deepStrictEqual(domain.line(text), { ok: false, reason });
	}
});

test("line refuses both ends of every forbidden range at each place", () => {
	ok("line" in domain);
	const refused = { ok: false, reason: "forbidden-character" };
	for (const point of FORBIDDEN.flat()) {
		const sign = String.fromCodePoint(point);
		for (const text of [sign, `${sign}東`, `東${sign}京`, `東${sign}`]) {
			deepStrictEqual(domain.line(text), refused, point.toString(16));
		}
	}
});

test("line accepts the neighbors of every forbidden range inside a text", () => {
	ok("line" in domain);
	const beside = FORBIDDEN.flatMap(([first, last]) => [first - 1, last + 1]);
	const kept = beside.filter(
		(point) => point >= 0 && point <= 0x10ffff && !isForbidden(point),
	);
	strictEqual(kept.length, 72);
	for (const point of kept) {
		const text = `東${String.fromCodePoint(point)}京`;
		const accepted = { ok: true, value: text };
		deepStrictEqual(domain.line(text), accepted, point.toString(16));
	}
});

test("line refuses a mark, a selector, or a joiner without its base", () => {
	ok("line" in domain);
	const texts = [
		"\uFE0F",
		"\u3099か",
		"\u0300a",
		"\u0301\u0301a",
		"\u20DDa",
		"\u093E\u0915",
		"葛\u{E0100}\u{E0101}",
		"葛\uFE0F\uFE0F城",
		"葛\uFE0F\u180B",
		"葛\uFE0F\u{E01EF}",
		"葛 \uFE0F城",
		"葛\u3000\uFE0F城",
		"葛\u200C\uFE0F城",
		"葛\u200D\u{E0100}城",
		"葛\u200C\u200C城",
		"葛\u200C\u200D城",
		"葛\u200D\u200C城",
		"葛\u200D\u200D城",
	];
	for (const text of texts) {
		const refused = { ok: false, reason: "orphan-mark" };
		deepStrictEqual(domain.line(text), refused);
	}
});

test("line refuses a blank at either end of a text", () => {
	ok("line" in domain);
	const refused = { ok: false, reason: "blank-edge" };
	const spaces = [
		0x20, 0xa0, 0x1680, 0x2000, 0x2005, 0x200a, 0x202f, 0x205f, 0x3000,
	];
	for (const point of [...spaces, 0x200c, 0x200d, 0x2800]) {
		const sign = String.fromCodePoint(point);
		for (const text of [sign, `${sign}名前`, `名前${sign}`, `\u3099${sign}`]) {
			deepStrictEqual(domain.line(text), refused, point.toString(16));
		}
	}
});

test("line names the first reason in its stated order", () => {
	ok("line" in domain);
	const refused: [string, domain.LineRefusal][] = [
		[`${"a".repeat(200)}\n`, "too-long"],
		[" か\u3099\n", "forbidden-character"],
		["\u3099\n", "forbidden-character"],
		[" か\u3099", "blank-edge"],
		["\u3099 ", "blank-edge"],
		["\u0301か\u3099", "orphan-mark"],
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
			match(text, /^[^\p{Default_Ignorable_Code_Point}\p{M}\s\u2800]/u);
		}
	};
	await assert(property(string({ unit: "grapheme" }), check));
});
