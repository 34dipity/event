import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import type { Category } from "@event/domain";
import * as adapters from "../src/index.ts";
import { keysOf } from "./event-texts-values.ts";

test("categoryLabels gives each category a full label and a row label", () => {
	ok("categoryLabels" in adapters);
	const labels: Record<Category, [full: string, row: string]> = {
		cafe: ["コラボカフェ", "コラボカフェ"],
		shop: ["ポップアップストア", "ポップアップ"],
		exhibition: ["展示", "展示"],
		doujin: ["同人誌即売会", "同人誌即売会"],
		festival: ["祭り・花火", "祭り・花火"],
		"trade-fair": ["見本市", "見本市"],
		conference: ["カンファレンス", "カンファレンス"],
		anime: ["アニメ・マンガ・ゲーム・キャラクター", "ポップカルチャー"],
		local: ["地域の催し", "地域の催し"],
	};
	for (const category of keysOf(labels)) {
		const [full, row] = labels[category];
		deepStrictEqual(adapters.categoryLabels(category), { full, row });
	}
});
