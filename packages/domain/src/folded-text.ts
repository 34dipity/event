import { assume, type Brand } from "./brand.ts";
import { KANA_FORMS } from "./kana-forms.ts";
import { KANJI_FORMS } from "./kanji-forms.ts";

export type FoldedText = Brand<string, "FoldedText">;

const FORMS = KANA_FORMS + KANJI_FORMS;
const LISTED = new RegExp(`[${FORMS}]`, "gu");
const PAIRS = [...FORMS.matchAll(/(\S)(\S)/gu)];
const REPRESENTATIVES: ReadonlyMap<string | undefined, string | undefined> =
	new Map(PAIRS.map(([, variant, kept]) => [variant, kept]));
const TRADE_MARKS = /[™℠]/g;
const ACCENTS = /[\u0300-\u036F]/g;
const DASHES = /(?:(?![〜〰゠])[\p{Pd}−ー])+/gu;
const LONG_VOWEL = /(?<=\p{Script=Hiragana}\p{M}*)-/u;
const NUMBER_DASH = /(?<=\d)-(?=\d)/u;
const NAME_SIGNS = /(?<=\p{Script=Latin})[+#]+/u;
const KEPT = `${LONG_VOWEL.source}|${NUMBER_DASH.source}|${NAME_SIGNS.source}`;
const DROPPED =
	/[\p{C}\p{Me}\p{P}\p{S}\p{Z}\p{Default_Ignorable_Code_Point}]\p{M}*|^\p{M}+/u;
const SIGNS = new RegExp(`(${KEPT})|${DROPPED.source}`, "gu");

function representative(sign: string): string {
	return REPRESENTATIVES.get(sign) ?? sign;
}

export function foldedText(text: string): FoldedText {
	const folded = text
		.replace(TRADE_MARKS, " ")
		.normalize("NFKD")
		.toLowerCase()
		.replaceAll("ς", "σ")
		.replace(ACCENTS, "")
		.replace(LISTED, representative)
		.replace(DASHES, "-")
		.replace(SIGNS, "$1")
		.normalize("NFC");
	return assume<string, "FoldedText">(folded);
}
