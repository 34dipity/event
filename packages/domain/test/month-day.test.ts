import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lengthOf } from "./exhaustive/gregorian.ts";

test("monthDay accepts each date that some year holds and no other", () => {
	ok("monthDay" in domain);
	deepStrictEqual(domain.monthDay(2, 29), { month: 2, day: 29 });
	strictEqual(domain.monthDay(1.5, 1), undefined);
	strictEqual(domain.monthDay(1, Number.NaN), undefined);
	let accepted = 0;
	for (let month = -1; month <= 14; month += 1) {
		const known = month >= 1 && month <= 12;
		const length = known ? lengthOf(2000, month) : 0;
		for (let day = -1; day <= 33; day += 1) {
			const made = domain.monthDay(month, day);
			const expected = day >= 1 && day <= length ? { month, day } : undefined;
			deepStrictEqual(made, expected);
			accepted += made === undefined ? 0 : 1;
		}
	}
	strictEqual(accepted, 366);
});
