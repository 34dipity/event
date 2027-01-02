import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("findsEvery finds each word at any place of one text", () => {
	ok("findsEvery" in domain);
	const cases: [texts: string[], query: string, found: boolean][] = [
		[["ＨＯＳＨＩ×ツキの市"], "hoshi", true],
		[["ＨＯＳＨＩ×ツキの市"], "ツキ", true],
		[["ＨＯＳＨＩ×ツキの市"], "の市", true],
		[["ＨＯＳＨＩ×ツキの市"], "ホシの市", false],
		[["ゆる星△", "ユルボシ"], "ゆるぼし", true],
		[["ゆる星△", "ユルボシ"], "星ゆる", false],
		[["ソラ★マチ", "髙月ホール"], "高月 空町", false],
		[["ソラ★マチ", "髙月ホール"], "高月 そらまち", true],
		[["ソラ★マチ"], "", true],
		[[], "そら", false],
		[[], "", true],
	];
	for (const [texts, query, found] of cases) {
		const text = domain.searchText(texts, []);
		strictEqual(domain.findsEvery(text, domain.keywords(query)), found);
	}
});

test("searchText folds each text and leaves out an empty fold", () => {
	ok("searchText" in domain);
	const texts = ["ソラ★マチ", "★", "", "髙月ホール"];
	const text = domain.searchText(texts, ["", "ツキ区", "〜"]);
	strictEqual(text.anywhere, "そらまち\n高月ほ-る");
	strictEqual(text.fromStart, "つき区");
	strictEqual(domain.searchText(["★"], []).anywhere, "");
});

test("findsEvery finds a word at the start of an area name and at no other place", () => {
	ok("findsEvery" in domain);
	const places = ["東京都渋谷区", "渋谷区"];
	const cases: [areas: string[], query: string, found: boolean][] = [
		[places, "東京", true],
		[places, "東京都", true],
		[places, "東京都渋谷区", true],
		[places, "東京都渋谷区渋谷", false],
		[places, "渋谷", true],
		[places, "渋谷区", true],
		[places, "京都", false],
		[places, "谷区", false],
		[places, "渋谷 ほし", true],
		[places, "谷区 ほし", false],
		[["星川県", "月島市"], "星川県月島", false],
		[[], "東京", false],
		[[], "ほし", true],
	];
	for (const [areas, query, found] of cases) {
		const text = domain.searchText(["ホシの市"], areas);
		strictEqual(domain.findsEvery(text, domain.keywords(query)), found);
	}
});

test("findsEvery keeps a word about Kyoto out of the metropolis of Tokyo", () => {
	ok("findsEvery" in domain);
	const cases: [name: string, query: string, found: boolean][] = [
		["東京都星空美術館", "京都", false],
		["東京都星空美術館", "京都星空", false],
		["東京都星空美術館", "京", true],
		["東京都星空美術館", "東京", true],
		["東京都星空美術館", "東京都星空", true],
		["東京都星空美術館", "都星空", true],
		["京都星空美術館", "京都", true],
		["京都星空美術館", "京都星空", true],
		["東京と京都の星空展", "京都", true],
		["東京都・京都の星空展", "京都", true],
		["京都・東京の星空展", "京都東京", true],
		["京都東の星空展", "京都東京の星空", false],
		["北京・東京都市写真展", "京都", false],
		["関東・京都の星空展", "京都", false],
		["関東（京都）の星空展", "関東（京都）", false],
		["関西（京都）の星空展", "関西（京都）", true],
	];
	for (const [name, query, found] of cases) {
		const text = domain.searchText([name], []);
		strictEqual(domain.findsEvery(text, domain.keywords(query)), found);
	}
});
