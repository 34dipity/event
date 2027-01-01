import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { sourceOf } from "../checked-values.ts";

function everyList(): (readonly domain.Source[])[] {
	const all = ["a", "a-b", "ab"].flatMap((id) =>
		["c", "b-c", "bc"].map((key) => sourceOf(id, key)),
	);
	const lists: (readonly domain.Source[])[] = [[]];
	for (const list of lists) {
		if (list.length < 3) {
			lists.push(...all.map((source) => [...list, source]));
		}
	}
	return lists;
}

function repeats(list: readonly domain.Source[]): boolean {
	return list.some((left, place) =>
		list
			.slice(place + 1)
			.some((right) => left.id === right.id && left.key === right.key),
	);
}

test("sources judges every list of up to three of nine pairs", () => {
	ok("sources" in domain);
	let accepted = 0;
	for (const list of everyList()) {
		const made = domain.sources(list);
		const second = repeats(list) ? "source-repeated" : list;
		const expected = list.length === 0 ? "no-source" : second;
		deepStrictEqual(made.ok ? made.value : made.reason, expected);
		accepted += made.ok ? 1 : 0;
	}
	strictEqual(accepted, 9 + 9 * 8 + 9 * 8 * 7);
});
