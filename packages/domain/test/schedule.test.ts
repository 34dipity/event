import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

test("minuteOfDay counts minutes from midnight into the next morning", () => {
	ok("minuteOfDay" in domain);
	strictEqual(domain.minuteOfDay(0, 0), 0);
	strictEqual(domain.minuteOfDay(23, 59), 1439);
	strictEqual(domain.minuteOfDay(25, 30), 1530);
	strictEqual(domain.minuteOfDay(47, 59), 2879);
});

test("minuteOfDay refuses a time outside two days or a part of a minute", () => {
	ok("minuteOfDay" in domain);
	const refused: [number, number][] = [
		[48, 0],
		[-1, 0],
		[10, 60],
		[10, -1],
		[10.5, 0],
		[10, 0.5],
		[Number.NaN, 0],
	];
	for (const [hour, minute] of refused) {
		strictEqual(domain.minuteOfDay(hour, minute), undefined);
	}
});
