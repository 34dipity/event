import type { FoldedText } from "./folded-text.ts";
import { findsEvery } from "./search-text.ts";
import type { SearchableRow } from "./searchable-row.ts";

export interface Conditions {
	readonly words: readonly FoldedText[];
}

export function satisfies(
	searched: SearchableRow,
	conditions: Conditions,
): boolean {
	return findsEvery(searched.text, conditions.words);
}
