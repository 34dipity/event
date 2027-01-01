import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { between, day } from "./schedule-values.ts";

function shown({ ranges }: domain.DaysDescription): string {
	return ranges.map(({ first, last }) => `${first} to ${last}`).join(", ");
}

test("describeDays lists neighboring days as one range and another day alone", () => {
	ok("describeDays" in domain);
	const listed: [number[], string][] = [
		[[], ""],
		[[5], "5 to 5"],
		[[5, 6], "5 to 6"],
		[[5, 7], "5 to 5, 7 to 7"],
		[[1, 2, 3, 5, 7], "1 to 3, 5 to 5, 7 to 7"],
		[[7, 3, 2, 7, 5, 3], "2 to 3, 5 to 5, 7 to 7"],
	];
	for (const [held, expected] of listed) {
		strictEqual(shown(domain.describeDays(held.map(day))), expected);
	}
	const described = domain.describeDays([7, 5, 6].map(day));
	deepStrictEqual(described, { ranges: [between(5, 7)] });
});
