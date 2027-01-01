import { assume, type Brand } from "./brand.ts";
import { type FoldedText, foldedText } from "./folded-text.ts";

export type SearchText = Brand<
	{ readonly anywhere: string; readonly fromStart: string },
	"SearchText"
>;

function joined(texts: readonly string[]): string {
	return texts.map(foldedText).join("\n");
}

export function searchText(
	anywhere: readonly string[],
	fromStart: readonly string[],
): SearchText {
	return assume({ anywhere: joined(anywhere), fromStart: joined(fromStart) });
}

function startsIn(texts: string, word: FoldedText): boolean {
	return `\n${texts}`.includes(`\n${word}`);
}

export function findsEvery(
	text: SearchText,
	words: readonly FoldedText[],
): boolean {
	return words.every(
		(word) => text.anywhere.includes(word) || startsIn(text.fromStart, word),
	);
}
