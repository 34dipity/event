import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("dayNumber accepts the whole days that Temporal.PlainDate represents", () => {
	ok("dayNumber" in domain);
	strictEqual(domain.dayNumber(0), 0);
	strictEqual(domain.dayNumber(-100_000_000), -100_000_000);
	strictEqual(domain.dayNumber(100_000_000), 100_000_000);
	strictEqual(domain.dayNumber(-100_000_001), undefined);
	strictEqual(domain.dayNumber(100_000_001), undefined);
	strictEqual(domain.dayNumber(0.5), undefined);
	strictEqual(domain.dayNumber(Number.NaN), undefined);
});
