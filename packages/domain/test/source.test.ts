import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { addressOf, sourceOf } from "./checked-values.ts";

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
