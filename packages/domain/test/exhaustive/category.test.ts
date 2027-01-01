import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const ORDER =
	"cafe shop exhibition doujin festival trade-fair conference anime local";

const VALUES = [
	"anime",
	"cafe",
	"conference",
	"doujin",
	"exhibition",
	"festival",
	"local",
	"shop",
	"trade-fair",
] as const;

function everyList(): (readonly domain.Category[])[] {
	const lists: (readonly domain.Category[])[] = [[]];
	for (const list of lists) {
		if (list.length < 4) {
			lists.push(...VALUES.map((value) => [...list, value]));
		}
	}
	return lists;
}

function held(list: readonly domain.Category[]): unknown {
	if (list.length === 0) {
		return "no-category";
	}
	if (list.length === 4) {
		return "too-many-categories";
	}
	const ordered = list.toSorted(
		(left, right) => ORDER.indexOf(left) - ORDER.indexOf(right),
	);
	return ordered.some((value, place) => value === ordered[place + 1])
		? "category-repeated"
		: ordered;
}

test("categories judges every list of up to four values", () => {
	ok("categories" in domain);
	let accepted = 0;
	for (const list of everyList()) {
		const made = domain.categories(list);
		deepStrictEqual(made.ok ? made.value : made.reason, held(list));
		accepted += made.ok ? 1 : 0;
	}
	strictEqual(accepted, 9 + 9 * 8 + 9 * 8 * 7);
});
