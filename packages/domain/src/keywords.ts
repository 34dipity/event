import { type FoldedText, foldedText } from "./folded-text.ts";

export function keywords(query: string): readonly FoldedText[] {
	return query.split(/\p{White_Space}/u).map(foldedText);
}
