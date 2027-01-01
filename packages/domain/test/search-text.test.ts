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
