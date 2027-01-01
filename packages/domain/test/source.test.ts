import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import {
	array,
	assert,
	constantFrom,
	property,
	string,
	tuple,
} from "fast-check";
import * as domain from "../src/index.ts";
import { addressOf, lineOf, sourceOf } from "./checked-values.ts";

test("sources keeps its list in the order of the priority", () => {
	ok("sources" in domain);
	const file = sourceOf("files", "hoshimi-market");
	const feed = sourceOf("hoshimi-city", "2027_0031");
	const page = sourceOf("hoshimi-hall", "星の市");
	for (const list of [[file], [file, feed, page], [page, feed, file]]) {
		deepStrictEqual(domain.sources(list), { ok: true, value: list });
	}
});

test("sources refuses an empty list and a repeated pair of ID and key", () => {
	ok("sources" in domain);
	const feed = sourceOf("hoshimi-city", "31");
	const moved = { ...feed, address: addressOf("https://data.example/b.csv") };
	const refused: [domain.Source[], string][] = [
		[[], "no-source"],
		[[feed, feed], "source-repeated"],
		[[feed, sourceOf("files", "31"), moved], "source-repeated"],
	];
	for (const [list, reason] of refused) {
		deepStrictEqual(domain.sources(list), { ok: false, reason });
	}
});

test("sources tells two pairs apart whose joined texts are alike", () => {
	ok("sources" in domain);
	const apart: [string, string, string, string][] = [
		["city", "2027_0031", "city", "2027_0032"],
		["city", "31", "town", "31"],
		["a", "bc", "ab", "c"],
		["a", "b-c", "a-b", "c"],
		["a", "b/c", "a", "b"],
	];
	for (const [leftId, leftKey, rightId, rightKey] of apart) {
		const list = [sourceOf(leftId, leftKey), sourceOf(rightId, rightKey)];
		deepStrictEqual(domain.sources(list), { ok: true, value: list });
	}
});

test("sources refuses a list exactly when two of its pairs are equal", async () => {
	ok("sources" in domain);
	const check = (pairs: [string, string][]): void => {
		const repeats = pairs.some(([id, key], place) =>
			pairs
				.slice(place + 1)
				.some(([otherId, otherKey]) => otherId === id && otherKey === key),
		);
		const made = domain.sources(pairs.map((pair) => sourceOf(...pair)));
		strictEqual(made.ok, !repeats);
	};
	const id = constantFrom("a", "b", "a-b", "b-a");
	const signs = { unit: constantFrom("a", "b", "-", "/"), minLength: 1 };
	const pair = tuple(id, string({ ...signs, maxLength: 3 }));
	await assert(property(array(pair, { minLength: 1 }), check));
});

test("sources copies the known fields of a source and of its basis", () => {
	ok("sources" in domain);
	const checkedAt = domain.instant(1_798_761_600_000);
	const city = sourceOf("hoshimi-city", "31");
	const plain = { ...city, processed: false, checkedAt };
	const name = lineOf("CC BY 4.0");
	const terms = addressOf("https://data.example/terms");
	const licence = { kind: "licence", name, terms } as const;
	for (const basis of [licence, { kind: "facts" } as const]) {
		const noisy = { ...plain, basis: { ...basis, rows: 7 }, rows: 7 };
		const list = [noisy, sourceOf("files", "31")];
		const made = domain.sources(list);
		list.pop();
		const value = [{ ...plain, basis }, sourceOf("files", "31")];
		deepStrictEqual(made, { ok: true, value });
	}
});
