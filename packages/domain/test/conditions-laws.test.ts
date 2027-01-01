import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	type Arbitrary,
	assert,
	boolean,
	property,
	record,
	shuffledSubarray,
} from "fast-check";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { rowWith, smallCountry, visitIn } from "./row-values.ts";
import { accepted } from "./schedule-values.ts";

function someConditions(): Arbitrary<domain.Conditions> {
	const areas = smallCountry().map(({ area }) => area);
	return record({
		words: shuffledSubarray([...domain.keywords("ソラ 市 祭り")]),
		areas: shuffledSubarray(areas),
		admitsPrefectureAlone: boolean(),
		categories: shuffledSubarray<domain.Category>(["cafe", "shop", "anime"]),
		modes: shuffledSubarray<"onsite" | "online">(["onsite", "online"]),
		isFree: boolean(),
	});
}

function manyRows(): domain.SearchableRow[] {
	const country = smallCountry();
	const free = accepted(domain.price({ kind: "free" }));
	const visits = country.map(({ area }) => visitIn(area));
	const mixed = visitIn("45102", {}, "mixed");
	const attendances = [{ mode: "online" } as const, mixed, ...visits];
	const lists: domain.Category[][] = [["cafe", "anime"], ["shop"], ["local"]];
	return attendances.flatMap((attendance) =>
		lists.flatMap((list) =>
			["ソラの市", "ソラ祭り"].flatMap((text) =>
				[undefined, free].map((price) => {
					const categories = accepted(domain.categories(list));
					const facts = { name: lineOf(text), attendance, categories, price };
					return domain.searchable(rowWith(facts, country));
				}),
			),
		),
	);
}

test("a further condition never adds a row", async () => {
	ok("satisfies" in domain);
	const rows = manyRows();
	const found = (conditions: domain.Conditions): domain.SearchableRow[] =>
		rows.filter((row) => domain.satisfies(row, conditions));
	const check = (conditions: domain.Conditions): void => {
		const wider: Partial<domain.Conditions>[] = [
			{ words: conditions.words.slice(1) },
			{ words: [] },
			{ areas: [] },
			{ categories: [] },
			{ modes: [] },
			{ isFree: false },
		];
		const fitting = found(conditions);
		for (const each of wider) {
			const before = found({ ...conditions, ...each });
			const added = fitting.filter((row) => !before.includes(row));
			deepStrictEqual(added, []);
		}
	};
	await assert(property(someConditions(), check));
});

test("the order of the wanted values changes nothing", async () => {
	ok("satisfies" in domain);
	const rows = manyRows();
	const check = (conditions: domain.Conditions): void => {
		const ordered = {
			...conditions,
			words: conditions.words.toSorted(),
			areas: conditions.areas.toSorted(),
			categories: conditions.categories.toSorted(),
			modes: conditions.modes.toSorted(),
		};
		deepStrictEqual(
			rows.filter((row) => domain.satisfies(row, conditions)),
			rows.filter((row) => domain.satisfies(row, ordered)),
		);
	};
	await assert(property(someConditions(), check));
});
