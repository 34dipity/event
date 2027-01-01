import type { Row } from "./row.ts";
import { type SearchText, searchText } from "./search-text.ts";

export interface SearchableRow {
	readonly row: Row;
	readonly text: SearchText;
}

function eventTexts(row: Row): readonly string[] {
	const { name, aliases, readings, organizers } = row;
	return [name, ...aliases, ...readings, ...organizers];
}

function venueTexts({ attendance }: Row): readonly string[] {
	if (attendance.mode === "online") {
		return [];
	}
	const { name, space, aliases, address } = attendance.venue;
	const texts = [name, space, ...aliases, address];
	return texts.filter((text) => text !== undefined);
}

function textOf(row: Row): SearchText {
	return searchText([...eventTexts(row), ...venueTexts(row)], []);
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
