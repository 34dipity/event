import type { Category } from "./category.ts";

export const CATEGORY_NAMES: Readonly<Record<Category, readonly string[]>> = {
	cafe: ["コラボカフェ", "CAFE"],
	shop: ["ポップアップストア", "POP UP STORE"],
	exhibition: ["展示", "展覧会"],
	doujin: ["同人誌即売会"],
	festival: [],
	"trade-fair": ["見本市", "展示会"],
	conference: ["カンファレンス", "CONFERENCE"],
	anime: [],
	local: ["地域の催し"],
};
