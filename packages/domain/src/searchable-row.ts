import type { Row } from "./row.ts";
import { type SearchText, searchText } from "./search-text.ts";

export interface SearchableRow {
	readonly row: Row;
	readonly text: SearchText;
}

function textOf({ name, aliases, readings, organizers }: Row): SearchText {
	return searchText([name, ...aliases, ...readings, ...organizers], []);
}

export function searchable(row: Row): SearchableRow {
	let text: SearchText | undefined;
	return {
		row,
		get text() {
			text ??= textOf(row);
			return text;
		},
	};
}
