import type { Row } from "./row.ts";
import { type SearchText, searchText } from "./search-text.ts";

export interface SearchableRow {
	readonly row: Row;
	readonly text: SearchText;
}

export function searchable(row: Row): SearchableRow {
	const { name, aliases, readings, organizers } = row;
	const texts = [name, ...aliases, ...readings, ...organizers];
	return { row, text: searchText(texts, []) };
}
