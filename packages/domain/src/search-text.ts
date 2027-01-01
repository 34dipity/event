import { assume, type Brand } from "./brand.ts";
import { type FoldedText, foldedText } from "./folded-text.ts";

export type SearchText = Brand<
	{ readonly anywhere: string; readonly fromStart: string },
	"SearchText"
>;

function joined(texts: readonly string[]): string {
	const folds = texts.map(foldedText);
	return folds.filter((fold) => fold !== "").join("\n");
}

export function searchText(
	anywhere: readonly string[],
	fromStart: readonly string[],
): SearchText {
	return assume({ anywhere: joined(anywhere), fromStart: joined(fromStart) });
}

function maskTokyo(text: string): string {
	return text.replaceAll("東京", "東 ");
}

function occursIn(texts: string, word: FoldedText): boolean {
	return word.startsWith("京都")
		? maskTokyo(texts).includes(maskTokyo(word))
		: texts.includes(word);
}

function startsIn(texts: string, word: FoldedText): boolean {
	return `\n${texts}`.includes(`\n${word}`);
}

export function findsEvery(
	text: SearchText,
	words: readonly FoldedText[],
): boolean {
	return words.every(
		(word) => occursIn(text.anywhere, word) || startsIn(text.fromStart, word),
	);
}
