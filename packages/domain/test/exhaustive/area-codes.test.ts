import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const CODE_UNITS = 65_536;

function everyCode(): Set<string> {
	const codes = new Set<string>();
	for (let prefecture = 1; prefecture <= 47; prefecture += 1) {
		const first = String(prefecture).padStart(2, "0");
		codes.add(first);
		for (let rest = 100; rest <= 999; rest += 1) {
			codes.add(first + String(rest));
		}
	}
	return codes;
}

const CODES = everyCode();

function agrees(text: string): boolean {
	const made = domain.area(text);
	if (made !== (CODES.has(text) ? text : undefined)) {
		ok(false, `${JSON.stringify(text)} gives ${made}`);
	}
	return made !== undefined;
}

test("area judges every text of one to five digits", () => {
	ok("area" in domain);
	const accepted = [1, 2, 3, 4, 5].map((length) => {
		let count = 0;
		for (let value = 0; value < 10 ** length; value += 1) {
			count += agrees(String(value).padStart(length, "0")) ? 1 : 0;
		}
		return count;
	});
	deepStrictEqual(accepted, [0, 47, 0, 0, 42_300]);
});

function places(code: string): [before: string, after: string][] {
	const added = Array.from({ length: code.length + 1 }, (_, at) => at);
	const replaced = added.slice(1);
	return [
		...added.map((at): [string, string] => [code.slice(0, at), code.slice(at)]),
		...replaced.map((at): [string, string] => [
			code.slice(0, at - 1),
			code.slice(at),
		]),
	];
}

test("area judges every code unit added to a code or put into it", () => {
	ok("area" in domain);
	const all = ["13", "13101"].flatMap(places);
	strictEqual(all.length, 16);
	for (const [before, after] of all) {
		for (let unit = 0; unit < CODE_UNITS; unit += 1) {
			agrees(before + String.fromCharCode(unit) + after);
		}
	}
});
