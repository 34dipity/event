import { addressTexts } from "./address-texts.ts";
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
	const { name, space, aliases } = attendance.venue;
	return present([name, space, ...aliases]);
}

function addressOf({ attendance }: Row): string {
	return attendance.mode === "online" ? "" : (attendance.venue.address ?? "");
}

function areaNames({ areas }: Row): readonly string[] {
	const [prefecture, municipality, ward] = areas.map(({ name }) => name);
	const wardAlone = municipality && ward?.slice(municipality.length);
	return present([prefecture, municipality, wardAlone]);
}

function textOf(row: Row): SearchText {
	const { rest, starts } = addressTexts(addressOf(row), areaNames(row));
	return searchText([...eventTexts(row), ...venueTexts(row), rest], starts);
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
