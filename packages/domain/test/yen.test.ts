import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { assert, double, integer, oneof, property } from "fast-check";
import * as domain from "../src/index.ts";

test("yen accepts a whole amount from zero to seven digits", () => {
	ok("yen" in domain);
	for (const amount of [0, 1, 1500, 1_000_000, 9_999_998, 9_999_999]) {
		strictEqual(domain.yen(amount), amount);
	}
});

test("yen refuses a debt, a part of a yen, and an amount of eight digits", () => {
	ok("yen" in domain);
	const infinity = Number.POSITIVE_INFINITY;
	const parts = [0.5, 1499.5, 9_999_999.5, -0.5];
	const outside = [-1, -1500, 10_000_000, 20_270_101, infinity, -infinity];
	for (const amount of [...parts, ...outside, Number.NaN]) {
		strictEqual(domain.yen(amount), undefined, String(amount));
	}
});

test("yen returns a zero without a sign", () => {
	ok("yen" in domain);
	strictEqual(domain.yen(-0), 0);
});

test("yen agrees with a pattern of digits over any number", async () => {
	ok("yen" in domain);
	const check = (value: number): void => {
		const digits = /^[0-9]{1,7}$/.test(String(value));
		strictEqual(domain.yen(value), digits ? Math.abs(value) : undefined);
	};
	const near = integer({ min: -20_000_000, max: 20_000_000 });
	await assert(property(oneof(near, double()), check), { numRuns: 2000 });
});
