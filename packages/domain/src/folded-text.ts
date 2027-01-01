import { assume, type Brand } from "./brand.ts";

export type FoldedText = Brand<string, "FoldedText">;

export function foldedText(text: string): FoldedText {
	const folded = text.normalize("NFKD").toLowerCase().normalize("NFC");
	return assume<string, "FoldedText">(folded);
}
