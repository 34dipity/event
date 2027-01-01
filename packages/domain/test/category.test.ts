import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

const VOCABULARY = [
	"cafe",
	"shop",
	"exhibition",
	"doujin",
	"festival",
	"trade-fair",
	"conference",
	"anime",
	"local",
] as const;

test("categories accepts one to three values of the vocabulary", () => {
	ok("categories" in domain);
	for (const value of VOCABULARY) {
		deepStrictEqual(domain.categories([value]), { ok: true, value: [value] });
	}
	const value = ["shop", "festival", "local"] as const;
	deepStrictEqual(domain.categories(value), { ok: true, value });
});

test("categories returns its values in the order of the vocabulary", () => {
	ok("categories" in domain);
	for (const [place, later] of VOCABULARY.entries()) {
		for (const earlier of VOCABULARY.slice(0, place)) {
			const made = domain.categories([later, earlier]);
			deepStrictEqual(made, { ok: true, value: [earlier, later] });
		}
	}
});

test("categories refuses an empty list, a fourth value, and a repeat", () => {
	ok("categories" in domain);
	const refused: [domain.Category[], string][] = [
		[[], "no-category"],
		[["cafe", "shop", "anime", "local"], "too-many-categories"],
		[["cafe", "cafe"], "category-repeated"],
		[["anime", "cafe", "anime"], "category-repeated"],
		[["cafe", "cafe", "cafe", "cafe"], "too-many-categories"],
	];
	for (const [list, reason] of refused) {
		deepStrictEqual(domain.categories(list), { ok: false, reason });
	}
});
