import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("foldedText gives a European letter without a decomposition its plain spelling", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["Sternweiß", "sternweiss"],
		["STERNWEISS", "sternweiss"],
		["STERNWEIẞ+", "sternweiss+"],
		["ßÆæŒœ", "ssaeaeoeoe"],
		["ØøĐđÐðŁł", "ooddddll"],
		["ĦħŦŧŊŋ", "hhttnn"],
		["ĸıÞþ", "qithth"],
		["ǾǽŁ\u0301", "oael"],
		["ƀƁ", "ƀɓ"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});

test("foldedText drops a letter that stands for an apostrophe", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["Lano'e", "lanoe"],
		["Lano\u2018e", "lanoe"],
		["Lano\u02BBe", "lanoe"],
		["Jun\u02BCichi", "junichi"],
		["ŉ", "n"],
		["\u02B9a\u02EEb", "ab"],
		["\u02B8\u02AF", "y\u02AF"],
		["C\u02BC+", "c"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});
