import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as adapters from "../src/index.ts";

test("systemClock reports the host time as an instant", (context) => {
	ok("systemClock" in adapters);
	const newYearInJapan = 1_798_729_200_000;
	context.mock.timers.enable({ apis: ["Date"], now: newYearInJapan });
	strictEqual(adapters.systemClock.now(), newYearInJapan);
});
