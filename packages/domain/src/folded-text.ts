import { assume, type Brand } from "./brand.ts";
import { KANA_FORMS } from "./kana-forms.ts";
import { KANJI_FORMS } from "./kanji-forms.ts";
import { LATIN_FORMS } from "./latin-forms.ts";

export type FoldedText = Brand<string, "FoldedText">;

const FORMS = `${LATIN_FORMS}${KANA_FORMS}${KANJI_FORMS}`.replace(/\s/g, " ");
const VARIANTS = new RegExp(`[${FORMS.replace(/\s|(?<=\S)\S/gu, "")}]`, "gu");
const TRADE_MARKS = /[™℠]/g;
const ACCENTS = /[\u0300-\u036F]/g;
const REPEATED_KANA = /(\p{Script=Hiragana})\p{M}*ゝ[\p{M}ゝ]*/gu;
const DASHES = /(?:(?![〜〰゠])[\p{Pd}−ー])+/gu;
const LONG_VOWEL = /(?<=\p{Script=Hiragana}\p{M}*)-/u;
const NUMBER_DASH = /(?<=\d)-(?=\d)/u;
const NAME_SIGNS = /(?<=\p{Script=Latin})[+#]+/u;
const KEPT = `${LONG_VOWEL.source}|${NUMBER_DASH.source}|${NAME_SIGNS.source}`;
const DROPPED =
	/[\p{C}\p{Me}\p{P}\p{S}\p{Z}\p{Default_Ignorable_Code_Point}\u02B9-\u02EE]\p{M}*|^\p{M}+/u;
const SIGNS = new RegExp(`(${KEPT})|${DROPPED.source}`, "gu");

function representative(variant: string): string {
	const start = FORMS.indexOf(variant) + variant.length;
	return FORMS.slice(start, FORMS.indexOf(" ", start));
}

function writtenOut(run: string, kana: string): string {
	return run.replaceAll("ゝ", kana);
}

export function foldedText(text: string): FoldedText {
	const folded = text
		.replace(TRADE_MARKS, " ")
		.normalize("NFKD")
		.toLowerCase()
		.replaceAll("ς", "σ")
		.replace(ACCENTS, "")
		.replace(VARIANTS, representative)
		.replace(REPEATED_KANA, writtenOut)
		.replaceAll("ゝ", " ")
		.replace(DASHES, "-")
		.replace(SIGNS, "$1")
		.normalize("NFC");
	return assume<string, "FoldedText">(folded);
}
