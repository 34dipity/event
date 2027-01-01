import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("occurrenceKey accepts 1 to 32 letters, digits, and inner hyphens", () => {
	ok("occurrenceKey" in domain);
	const accepted = ["a", "7", "z9", "day-2", "a--b", "first-night-of-2027"];
	const longest = ["x".repeat(31), "x".repeat(32), `x${"-".repeat(30)}x`];
	for (const text of [...accepted, ...longest]) {
		strictEqual(domain.occurrenceKey(text), text);
	}
	const signs = ["", "-", "-a", "a-", "A", "aBc", "a_b", "a.b", "a b", "a\n"];
	const longer = ["x".repeat(33), `x${"-".repeat(31)}x`, `${"x".repeat(31)}-`];
	for (const text of [...signs, ...longer, "夜の部"]) {
		strictEqual(domain.occurrenceKey(text), undefined);
	}
});

test("occurrenceKey accepts a hyphen inside a text and no other sign", () => {
	ok("occurrenceKey" in domain);
	const ends = "abcdefghijklmnopqrstuvwxyz0123456789";
	for (const code of Array.from({ length: 128 }, (_, index) => index)) {
		const sign = String.fromCharCode(code);
		const places = [sign, `${sign}a`, `a${sign}`, `a${sign}a`];
		const outer = ends.includes(sign);
		const expected = [outer, outer, outer, outer || sign === "-"];
		const made = places.map((text) => domain.occurrenceKey(text) === text);
		deepStrictEqual(made, expected, sign);
	}
});
