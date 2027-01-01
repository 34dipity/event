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

test("keywords ends a word at each bracket and at each quotation mark", () => {
	ok("keywords" in domain);
	const signs = '()[]{}（）［］｛｝「」｢｣『』【】〔〕〈〉《》〝〟"“”＂';
	for (const sign of signs) {
		deepStrictEqual(domain.keywords(`ソラ${sign}市`), ["そら", "市"]);
	}
	const queries: [query: string, words: string[]][] = [
		["ソラ館（星見県冬森町）", ["そら館", "星見県冬森町"]],
		["「ソラ」と『星』の市", ["そら", "と", "星", "の市"]],
		["（「”【", []],
		["Café d'Or d’Or", ["cafe", "dor"]],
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

test("keywords keeps the first of the words with one fold and their order", () => {
	ok("keywords" in domain);
	const queries: [query: string, words: string[]][] = [
		["屋台 花火 屋台", ["屋台", "花火"]],
		["ナツ ﾅﾂ なつ 夏", ["なつ", "夏"]],
		["Ｂ a b A", ["b", "a"]],
		["夏 夏祭り", ["夏", "夏祭り"]],
	];
	for (const [query, words] of queries) {
		deepStrictEqual(domain.keywords(query), words);
	}
});
