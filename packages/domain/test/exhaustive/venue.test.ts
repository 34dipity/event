import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { areaOf, lineOf } from "../checked-values.ts";

const NAMES = ["星見台文化会館", "ほしみホール", "星見台市民会館"];

function everyList(): (readonly string[])[] {
	const lists: (readonly string[])[] = [[]];
	for (const list of lists) {
		if (list.length < 4) {
			lists.push(...NAMES.map((name) => [...list, name]));
		}
	}
	return lists;
}

function countOf(list: readonly string[], name: string): number {
	return list.filter((each) => each === name).length;
}

function repeats(list: readonly string[]): boolean {
	return NAMES.some((name) => countOf(list, name) > 1);
}

test("names judges every list of up to four of three names", () => {
	ok("names" in domain);
	const accepted = everyList().filter((list) => {
		const made = domain.names(list.map(lineOf));
		deepStrictEqual(made, repeats(list) ? undefined : list);
		return made !== undefined;
	});
	strictEqual(accepted.length, 1 + 3 + 3 * 2 + 3 * 2 * 1);
});

test("venue judges every list of aliases beside every name", () => {
	ok("venue" in domain);
	const facts = { space: undefined, address: undefined, area: areaOf("45") };
	let accepted = 0;
	for (const name of NAMES.map(lineOf)) {
		for (const list of everyList()) {
			const aliases = list.map(lineOf);
			const made = domain.venue({ ...facts, name, aliases });
			const equal = countOf(list, name) > 0;
			const judged = equal ? "alias-equals-name" : "accepted";
			const expected = repeats(list) ? "alias-repeated" : judged;
			strictEqual(made.ok ? "accepted" : made.reason, expected);
			accepted += made.ok ? 1 : 0;
		}
	}
	strictEqual(accepted, 3 * (1 + 2 + 2 * 1));
});
