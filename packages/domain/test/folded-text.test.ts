import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("foldedText joins the widths, the cases, and the compositions of a letter", () => {
	ok("foldedText" in domain);
	const folds: [text: string, fold: string][] = [
		["", ""],
		["star2027", "star2027"],
		["STAR2027", "star2027"],
		["Ｓｔａｒ２０２７", "star2027"],
		["𝐒𝕋ᴬR", "star"],
		["ﬁ①Ⅳ℡㍿", "fi1ivtel株式会社"],
		["がぱ", "がぱ"],
		["か\u3099は\u309A", "がぱ"],
		["\uFA19社", "神社"],
	];
	for (const [text, fold] of folds) {
		strictEqual(domain.foldedText(text), fold);
	}
});
