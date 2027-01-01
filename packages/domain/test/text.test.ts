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
		"あ".repeat(200),
		"①㈱Ａｶﾞ",
		"葛\u{E0100}城市",
		"\u{1F468}\u200D\u{1F469}\u200D\u{1F467} \u2764\uFE0F",
		"Café Ōsaka",
		"\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u0645",
		"東京\u3000冬",
		"\uFA11",
		"\uE000",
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
		["\uFA19社", "not-normalized"],
		["\u3000名前", "outer-space"],
		["名前 ", "outer-space"],
		["\u3000", "outer-space"],
		["\u00A0a", "outer-space"],
		["a\u3000", "outer-space"],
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

test("line refuses every class of forbidden character inside a text", () => {
	ok("line" in domain);
	const points = [
		0x00, 0x0d, 0x1f, 0x7f, 0x85, 0x9f, 0x2029, 0xdc00, 0x61c, 0x200e, 0x200f,
		0x202a, 0x202d, 0x2066, 0x2069,
	];
	for (const point of points) {
		const text = `上${String.fromCharCode(point)}下`;
		const refused = { ok: false, reason: "forbidden-character" };
		deepStrictEqual(domain.line(text), refused);
	}
});

test("line refuses invisible characters, noncharacters, and tag characters", () => {
	ok("line" in domain);
	const refused = { ok: false, reason: "forbidden-character" };
	const points = [
		0xad, 0x180e, 0x200b, 0x2060, 0xfeff, 0xfffd, 0xfdd0, 0xfdef, 0xfffe,
		0xffff, 0x1fffe, 0x10ffff, 0xe0000, 0xe0001, 0xe0041, 0xe007f,
	];
	for (const point of points) {
		const text = `東${String.fromCodePoint(point)}京`;
		deepStrictEqual(domain.line(text), refused);
	}
	deepStrictEqual(domain.line("\uFEFF名前"), refused);
	const kept = "東\u{E0080}京";
	deepStrictEqual(domain.line(kept), { ok: true, value: kept });
});

test("line refuses annotation marks and the object replacement character", () => {
	ok("line" in domain);
	const refused = { ok: false, reason: "forbidden-character" };
	for (const point of [0xfff9, 0xfffa, 0xfffb, 0xfffc]) {
		const text = `東${String.fromCodePoint(point)}京`;
		deepStrictEqual(domain.line(text), refused);
	}
	const kept = "東\uFFF8京";
	deepStrictEqual(domain.line(kept), { ok: true, value: kept });
});

test("line refuses a mark or a variation selector without its base", () => {
	ok("line" in domain);
	const refused: [string, domain.LineRefusal][] = [
		["\uFE0F", "orphan-mark"],
		["\u3099か", "orphan-mark"],
		["\u0301a", "orphan-mark"],
		["\u0301a\u0301", "orphan-mark"],
		["\u20DDa", "orphan-mark"],
		["\u093E\u0915", "orphan-mark"],
		["葛\u{E0100}\u{E0101}", "orphan-mark"],
		["\u2764\uFE0F\uFE0F", "orphan-mark"],
		["a\uFE00\u{E0100}", "orphan-mark"],
		["\u3099 ", "outer-space"],
		["\u3099\n", "forbidden-character"],
	];
	for (const [text, reason] of refused) {
		deepStrictEqual(domain.line(text), { ok: false, reason });
	}
	const keycap = "1\uFE0F\u20E3";
	deepStrictEqual(domain.line(keycap), { ok: true, value: keycap });
});

test("line refuses a text without a visible character", () => {
	ok("line" in domain);
	const refused: [string, domain.LineRefusal][] = [
		["\u200D", "blank"],
		["\u200C\u200D", "blank"],
		["\u3164", "blank"],
		["\u2800", "blank"],
		["\u2061", "blank"],
		["\u3164\u2800\u200D", "blank"],
		["\u200D \u200D", "blank"],
		["\u200D ", "outer-space"],
		["\uFE0F", "orphan-mark"],
	];
	for (const [text, reason] of refused) {
		deepStrictEqual(domain.line(text), { ok: false, reason });
	}
	for (const text of ["\u2800a", "\u200Da", "\u3164\u30FB"]) {
		deepStrictEqual(domain.line(text), { ok: true, value: text });
	}
});

test("line names the first reason in its stated order", () => {
	ok("line" in domain);
	const refused: [string, domain.LineRefusal][] = [
		[`${"a".repeat(200)}\n`, "too-long"],
		["か\u3099\n", "forbidden-character"],
		[" a\nb", "forbidden-character"],
		[" か\u3099", "outer-space"],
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
