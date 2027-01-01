import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const UNITS = Array.from({ length: 65_536 }, (_, unit) =>
	String.fromCharCode(unit),
);

test("occurrenceKey judges every code unit at the ends and inside", () => {
	ok("occurrenceKey" in domain);
	const places: [number, number, number][] = [
		[0, 0, 36],
		[0, 1, 36],
		[1, 0, 36],
		[1, 1, 37],
		[0, 31, 36],
		[15, 16, 37],
		[31, 0, 36],
		[16, 16, 0],
	];
	for (const [before, after, expected] of places) {
		const accepted = UNITS.filter((unit) => {
			const text = "a".repeat(before) + unit + "a".repeat(after);
			return domain.occurrenceKey(text) === text;
		});
		strictEqual(accepted.length, expected);
		ok(accepted.every((unit) => /[-0-9a-z]/.test(unit)));
	}
});

test("occurrenceKey judges every length up to 40", () => {
	ok("occurrenceKey" in domain);
	for (const length of Array.from({ length: 41 }, (_, index) => index)) {
		const known = length >= 1 && length <= 32;
		const text = "7".repeat(length);
		strictEqual(domain.occurrenceKey(text), known ? text : undefined);
	}
});
