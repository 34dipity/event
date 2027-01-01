import { CATEGORY_NAMES } from "./category-names.ts";
import type { Row } from "./row.ts";
import { type SearchText, searchText } from "./search-text.ts";

export interface SearchableRow {
	readonly row: Row;
	readonly text: SearchText;
}

function present(texts: readonly (string | undefined)[]): readonly string[] {
	return texts.filter((text) => text !== undefined);
}

function eventTexts(row: Row): readonly string[] {
	const { name, aliases, readings, organizers, categories } = row;
	const kinds = categories.flatMap((each) => CATEGORY_NAMES[each]);
	return [name, ...aliases, ...readings, ...organizers, ...kinds];
}

function venueTexts({ attendance }: Row): readonly string[] {
	if (attendance.mode === "online") {
		return [];
	}
	const { name, space, aliases, address } = attendance.venue;
	return present([name, space, ...aliases, address]);
}

function areaTexts({ areas }: Row): readonly string[] {
	const [prefecture, municipality, ward] = areas.map(({ name }) => name);
	const wardAlone = municipality && ward?.slice(municipality.length);
	const names = present([prefecture, municipality, wardAlone]);
	return names.map((_, level) => names.slice(level).join(""));
}

function textOf(row: Row): SearchText {
	return searchText([...eventTexts(row), ...venueTexts(row)], areaTexts(row));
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
