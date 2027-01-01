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
