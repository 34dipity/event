import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { lengthOf, shown } from "./gregorian.ts";

const FURTHEST = 100_000_000;

test("dayOf accepts the first and the last admitted date and no date beyond", () => {
	ok("dayOf" in domain);
	strictEqual(domain.dayOf({ year: -271_821, month: 4, day: 19 }), undefined);
	strictEqual(domain.dayOf({ year: -271_821, month: 4, day: 20 }), -FURTHEST);
	strictEqual(domain.dayOf({ year: 275_760, month: 9, day: 13 }), FURTHEST);
	strictEqual(domain.dayOf({ year: 275_760, month: 9, day: 14 }), undefined);
});

test("dayOf accepts the real dates of one cycle of 400 years and no other", () => {
	ok("dayOf" in domain);
	let real = 0;
	for (let year = 1600; year < 2000; year += 1) {
		for (let month = -1; month <= 14; month += 1) {
			const known = month >= 1 && month <= 12;
			const length = known ? lengthOf(year, month) : 0;
			for (let day = -1; day <= 33; day += 1) {
				const found = domain.dayOf({ year, month, day }) !== undefined;
				if (found !== (day >= 1 && day <= length)) {
					ok(false, `${shown({ year, month, day })} gives ${found}`);
				}
				real += found ? 1 : 0;
			}
		}
	}
	strictEqual(real, 146_097);
});
