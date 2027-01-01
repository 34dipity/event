import { assume, type Brand } from "./brand.ts";
import { KANA_FORMS } from "./kana-forms.ts";

export type FoldedText = Brand<string, "FoldedText">;

const LISTED = new RegExp(`[${KANA_FORMS}]`, "gu");
const PAIRS = [...KANA_FORMS.matchAll(/(\S)(\S)/gu)];
const REPRESENTATIVES: ReadonlyMap<string | undefined, string | undefined> =
	new Map(PAIRS.map(([, variant, kept]) => [variant, kept]));
const ACCENTS = /[\u0300-\u036F]/g;

function representative(sign: string): string {
	return REPRESENTATIVES.get(sign) ?? sign;
}

export function foldedText(text: string): FoldedText {
	const folded = text
		.normalize("NFKD")
		.toLowerCase()
		.replaceAll("ς", "σ")
		.replace(ACCENTS, "")
		.replace(LISTED, representative)
		.normalize("NFC");
	return assume<string, "FoldedText">(folded);
}
