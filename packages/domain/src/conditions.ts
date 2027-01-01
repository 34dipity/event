import type { Area } from "./area.ts";
import type { NamedArea } from "./area-table.ts";
import type { Category } from "./category.ts";
import type { FoldedText } from "./folded-text.ts";
import { findsEvery } from "./search-text.ts";
import type { SearchableRow } from "./searchable-row.ts";

export interface Conditions {
	readonly words: readonly FoldedText[];
	readonly areas: readonly Area[];
	readonly admitsPrefectureAlone: boolean;
	readonly categories: readonly Category[];
	readonly modes: readonly ("onsite" | "online")[];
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

function mayLieIn(wanted: Area, path: readonly NamedArea[]): boolean {
	const last = path.at(-1);
	return last !== undefined && wanted.startsWith(last.area);
}

export function satisfies(
	searched: SearchableRow,
	conditions: Conditions,
): boolean {
	const { row } = searched;
	const { words, areas, categories, modes, isFree } = conditions;
	const { admitsPrefectureAlone } = conditions;
	const { mode } = row.attendance;
	const fits = (wanted: Area): boolean =>
		liesIn(wanted, row.areas) ||
		(admitsPrefectureAlone && mayLieIn(wanted, row.areas));
	return (
		holds(areas, fits) &&
		holds(categories, (wanted) => row.categories.includes(wanted)) &&
		holds(modes, (wanted) => mode === wanted || mode === "mixed") &&
		(!isFree || row.price?.kind === "free") &&
		(words.length === 0 || findsEvery(searched.text, words))
	);
}
