import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { instant } from "@event/domain";
import * as application from "../src/index.ts";

test("today is the day in Japan at the instant the clock reports", () => {
	ok("today" in application);
	const newYearInJapan = Date.UTC(2026, 11, 31, 15);
	const days = [newYearInJapan - 1, newYearInJapan].map((milliseconds) => {
		const now = instant(milliseconds);
		ok(now !== undefined);
		return application.today({ now: () => now });
	});
	deepStrictEqual(days, [20_818, 20_819]);
});
