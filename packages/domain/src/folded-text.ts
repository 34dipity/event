import { assume, type Brand } from "./brand.ts";

export type FoldedText = Brand<string, "FoldedText">;

const ACCENTS = /[\u0300-\u036F]/g;

export function foldedText(text: string): FoldedText {
	const folded = text
		.normalize("NFKD")
		.toLowerCase()
		.replace(ACCENTS, "")
		.normalize("NFC");
	return assume<string, "FoldedText">(folded);
}
