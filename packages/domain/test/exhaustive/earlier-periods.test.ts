import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";
import { period, STATUSES, span } from "../schedule-values.ts";
import { arrangements, countsOf } from "./enumeration.ts";
import { judged } from "./span-comparison.ts";

const DAYS = [undefined, 9, 10, 12, 13];

test("a span agrees with the rules for every list of up to three earlier periods", () => {
	ok("periodChange" in domain);
	const periods = DAYS.flatMap((first) =>
		DAYS.map((last) => period(first, last)),
	);
	const spans = [0, 1, 2, 3]
		.flatMap((length) => arrangements(periods, length))
		.flatMap((previous) =>
			STATUSES.map((status) => ({ ...span(10, 12), previous, status })),
		);
	strictEqual(spans.length, 81_380);
	deepStrictEqual(countsOf(spans, judged), {
		"previous-unstated": 9_255,
		"previous-reversed": 41_250,
		"previous-repeated": 3_240,
		"previous-unchanged": 4_605,
		"rescheduled-without-move": 286,
		"scheduled-after-move": 4_320,
		accepted: 18_424,
	});
});
