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
import { writtenNames } from "./arbitrary-name.ts";
import { lineOf } from "./checked-values.ts";
import { rowWith, smallCountry, visitIn, wanting } from "./row-values.ts";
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

function lostParts(name: domain.Line): string[] {
	const searched = domain.searchable(rowWith({ name }));
	const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
	const places = Array.from(segmenter.segment(name), ({ index }) => index);
	const parts = places.flatMap((start) =>
		[...places, name.length]
			.filter((end) => end > start)
			.map((end) => name.slice(start, end)),
	);
	return parts.filter((part) => {
		const conditions = wanting({ words: domain.keywords(part) });
		return !domain.satisfies(searched, conditions);
	});
}

test("satisfies finds an event by the words of each part of its name", async () => {
	ok("satisfies" in domain);
	const names = writtenNames
		.map((text) => domain.line(text.normalize("NFC").trim()))
		.filter((made) => made.ok);
	const check = (made: domain.Result<domain.Line, string>): void => {
		deepStrictEqual(lostParts(accepted(made)), []);
	};
	await assert(property(names, check), { numRuns: 1000 });
});

test("satisfies finds no event by the name of Kyoto inside the name of Tokyo", () => {
	ok("satisfies" in domain);
	deepStrictEqual(lostParts(lineOf("東京都ソラ館")), [
		"京都",
		"京都ソ",
		"京都ソラ",
		"京都ソラ館",
	]);
});
