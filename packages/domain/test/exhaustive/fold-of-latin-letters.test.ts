import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const LATIN = Array.from({ length: 0x11_0000 }, (_, point) =>
	String.fromCodePoint(point),
).filter((sign) => /^\p{Script=Latin}$/u.test(sign));
const SPELLED_BY_THE_TRANSFORM_ALONE = "ÞþıĸŊŋŦŧᵑ";
const WITHOUT_AN_APOSTROPHE_OR_A_TONE_MARK = "ŉẚ𐞁𐞂";

test("foldedText leaves no letter of the European languages without a plain spelling", () => {
	ok("foldedText" in domain);
	const european = LATIN.filter((letter) => /^[\u00C0-\u017F]$/.test(letter));
	strictEqual(european.length, 190);
	for (const letter of european) {
		match(domain.foldedText(letter), /^[a-z]+$/, letter);
	}
});

test("foldedText spells a letter as a collator does except in two known groups", () => {
	ok("foldedText" in domain);
	const { compare } = new Intl.Collator("en", { sensitivity: "base" });
	const apart = LATIN.filter((letter) => {
		const fold = domain.foldedText(letter);
		return /^[a-z]*$/.test(fold) && compare(letter, fold) !== 0;
	});
	const known =
		SPELLED_BY_THE_TRANSFORM_ALONE + WITHOUT_AN_APOSTROPHE_OR_A_TONE_MARK;
	deepStrictEqual(new Set(apart), new Set(known));
});
