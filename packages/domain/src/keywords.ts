import { type FoldedText, foldedText } from "./folded-text.ts";

export function keywords(query: string): readonly FoldedText[] {
	const words = query.split(/\p{White_Space}/u).map(foldedText);
	return [...new Set(words)].filter((word) => word !== "");
}
