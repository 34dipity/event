import { type FoldedText, foldedText } from "./folded-text.ts";

const WORD_END = /[\p{White_Space}\p{Ps}\p{Pe}"“”＂]/u;

export function keywords(query: string): readonly FoldedText[] {
	const words = query.split(WORD_END).map(foldedText);
	return [...new Set(words)].filter((word) => word !== "");
}
