import type { Area } from "./area.ts";
import type { NamedArea } from "./area-table.ts";
import type { Attendance } from "./attendance.ts";
import type { Category } from "./category.ts";
import type { FoldedText } from "./folded-text.ts";
import { findsEvery } from "./search-text.ts";
import type { SearchableRow } from "./searchable-row.ts";

export interface Conditions {
	readonly words: readonly FoldedText[];
	readonly areas: readonly Area[];
	readonly categories: readonly Category[];
	readonly modes: readonly Attendance["mode"][];
	readonly isFree: boolean;
}

function holds<Value>(
	wanted: readonly Value[],
	fits: (value: Value) => boolean,
): boolean {
	return wanted.length === 0 || wanted.some(fits);
}

function liesIn(wanted: Area, path: readonly NamedArea[]): boolean {
	return path.some(({ area }) => area === wanted);
}

export function satisfies(
	searched: SearchableRow,
	conditions: Conditions,
): boolean {
	const { row, text } = searched;
	const { words, areas, categories, modes, isFree } = conditions;
	return (
		findsEvery(text, words) &&
		holds(areas, (wanted) => liesIn(wanted, row.areas)) &&
		holds(categories, (wanted) => row.categories.includes(wanted)) &&
		holds(modes, (wanted) => row.attendance.mode === wanted) &&
		(!isFree || row.price?.kind === "free")
	);
}
