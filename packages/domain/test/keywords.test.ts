import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("keywords splits a query at each blank and folds every word", () => {
	ok("keywords" in domain);
	const queries: [query: string, words: string[]][] = [
		["ナツ", ["なつ"]],
		["ナツ ハナビ", ["なつ", "はなび"]],
		["花火\u3000ナツ\t屋台\n市", ["花火", "なつ", "屋台", "市"]],
		["花火\u00A0夏\u2003屋台\u0085市", ["花火", "夏", "屋台", "市"]],
		["花火\uFEFFナツ\u200B市", ["花火なつ市"]],
		["ホシ×ツキ・ソラ", ["ほしつきそら"]],
		["C++ ﾗｰﾒﾝ", ["c++", "ら-めん"]],
	];
	for (const [query, words] of queries) {
		deepStrictEqual(domain.keywords(query), words);
	}
});

test("keywords drops a word that holds neither a letter nor a digit", () => {
	ok("keywords" in domain);
	const queries: [query: string, words: string[]][] = [
		["", []],
		[" ", []],
		["★ ＋ # - ー 〜 \u3099", []],
		["\u3000花火  夏 ", ["花火", "夏"]],
		["花火 × 7 & A", ["花火", "7", "a"]],
	];
	for (const [query, words] of queries) {
		deepStrictEqual(domain.keywords(query), words);
	}
});
