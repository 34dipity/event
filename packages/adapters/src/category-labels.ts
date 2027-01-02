import type { Category } from "@event/domain";

export interface CategoryLabels {
	readonly full: string;
	readonly row: string;
}

function oneLabel(label: string): CategoryLabels {
	return { full: label, row: label };
}

const LABELS: Readonly<Record<Category, CategoryLabels>> = {
	cafe: oneLabel("コラボカフェ"),
	shop: { full: "ポップアップストア", row: "ポップアップ" },
	exhibition: oneLabel("展示"),
	doujin: oneLabel("同人誌即売会"),
	festival: oneLabel("祭り・花火"),
	"trade-fair": oneLabel("見本市"),
	conference: oneLabel("カンファレンス"),
	anime: {
		full: "アニメ・マンガ・ゲーム・キャラクター",
		row: "ポップカルチャー",
	},
	local: oneLabel("地域の催し"),
};

export function categoryLabels(category: Category): CategoryLabels {
	return LABELS[category];
}
