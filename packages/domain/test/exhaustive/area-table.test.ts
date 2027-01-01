import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { areaOf, namedAreaOf } from "../checked-values.ts";

type Place = readonly [code: string, name: string, ...above: string[]];

const COUNTRY: readonly Place[] = [
	["45", "星見県"],
	["45100", "星見市", "45"],
	["45102", "星見市南区", "45", "45100"],
	["45301", "南区", "45"],
	["46", "海辺県"],
	["46100", "星見市", "46"],
	["46101", "星見市南区", "46", "46100"],
];

function everyList(): (readonly Place[])[] {
	const lists: (readonly Place[])[] = [[]];
	for (const list of lists) {
		if (list.length < 4) {
			lists.push(...COUNTRY.map((place) => [...list, place]));
		}
	}
	return lists;
}

function named(places: readonly Place[]): domain.NamedArea[] {
	return places.map(([code, name]) => namedAreaOf(code, name));
}

function judged(list: readonly Place[]): string {
	const codes = list.map(([code]) => code);
	const isMissing = (code: string | undefined): boolean =>
		code !== undefined && !codes.includes(code);
	if (codes.some((code, place) => codes.indexOf(code) < place)) {
		return "area-repeated";
	}
	if (list.some(([, , prefecture]) => isMissing(prefecture))) {
		return "prefecture-missing";
	}
	return list.some(([, , , city]) => isMissing(city))
		? "city-missing"
		: "accepted";
}

function pathTo([code, , ...above]: Place): domain.NamedArea[] {
	const held = [...above, code];
	return named(COUNTRY.filter((each) => held.includes(each[0])));
}

test("areaTable and areaPath agree with a model on every short list", () => {
	ok("areaTable" in domain);
	ok("areaPath" in domain);
	const verdicts: string[] = [];
	for (const list of everyList()) {
		const made = domain.areaTable(named(list));
		verdicts.push(made.ok ? "accepted" : made.reason);
		strictEqual(verdicts.at(-1), judged(list));
		if (made.ok) {
			const held = COUNTRY.filter((place) => list.includes(place));
			deepStrictEqual(made.value, named(held));
			for (const place of COUNTRY) {
				const path = domain.areaPath(areaOf(place[0]), made.value);
				deepStrictEqual(path, held.includes(place) ? pathTo(place) : undefined);
			}
		}
	}
	const count = (wanted: string): number =>
		verdicts.filter((verdict) => verdict === wanted).length;
	strictEqual(count("accepted"), 191);
	strictEqual(count("area-repeated"), 1701);
	strictEqual(count("prefecture-missing"), 767);
	strictEqual(count("city-missing"), 142);
});
