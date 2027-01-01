import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { areaOf } from "../checked-values.ts";

const PLACES = new Map<string, readonly string[]>([
	["46", ["west ward", "east ward", "city rest", "town", "first rest"]],
	["46100", ["west ward", "east ward", "city rest"]],
	["46101", ["west ward"]],
	["46102", ["east ward"]],
	["46301", ["town"]],
	["47", ["village", "second rest"]],
	["47101", ["village"]],
]);

const CODES = [...PLACES.keys()];

function holds(outer: string, inner: string): boolean {
	const places = PLACES.get(outer) ?? [];
	return (PLACES.get(inner) ?? []).every((place) => places.includes(place));
}

test("contains agrees with the places of every pair in a small country", () => {
	ok("contains" in domain);
	const city = areaOf("46100");
	const cityOf = new Map([
		[areaOf("46101"), city],
		[areaOf("46102"), city],
	]);
	const pairs = CODES.flatMap((outer) =>
		CODES.map((inner): [string, string] => [outer, inner]),
	);
	strictEqual(pairs.length, 49);
	const held = pairs.filter(([outer, inner]) =>
		domain.contains(areaOf(outer), areaOf(inner), cityOf),
	);
	deepStrictEqual(
		held,
		pairs.filter(([outer, inner]) => holds(outer, inner)),
	);
	strictEqual(held.length, 14);
});
