import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

type Part = readonly [text: string, ...faults: domain.WebAddressRefusal[]];

const PARTS: readonly (readonly Part[])[] = [
	[["https://"], ["http://", "not-https"], ["https:/", "not-https"]],
	[[""], ["user@", "credentials"], [":@", "credentials"]],
	[["market.example"], ["localhost", "malformed-host"]],
	[[""], [":8443"], [":0", "malformed-port"]],
	[
		["/"],
		["/a/b"],
		["", "missing-path"],
		["/^", "forbidden-path-character"],
		["/..", "dot-segment"],
		["/../^", "dot-segment", "forbidden-path-character"],
	],
	[[""], ["?"], ["?a=1"], ["?'", "forbidden-query-character"]],
	[[""], ["#"], ["#`", "forbidden-fragment-character"]],
	[
		[""],
		["é", "forbidden-character"],
		["%", "malformed-escape"],
		["%é", "malformed-escape", "forbidden-character"],
	],
	[[""], ["a".repeat(2000), "too-long"]],
];

const COUNTS: readonly (readonly [string, number])[] = [
	["too-long", 15_552],
	["forbidden-character", 7776],
	["malformed-escape", 3888],
	["not-https", 2592],
	["credentials", 864],
	["malformed-host", 216],
	["malformed-port", 72],
	["missing-path", 24],
	["forbidden-path-character", 48],
	["dot-segment", 24],
	["forbidden-query-character", 12],
	["forbidden-fragment-character", 12],
	["accepted", 24],
];

function joined(starts: readonly Part[], ends: readonly Part[]): Part[] {
	return starts.flatMap(([start, ...before]) =>
		ends.map(([end, ...after]): Part => [start + end, ...before, ...after]),
	);
}

test("webAddress names the first of every combination of faults", () => {
	ok("webAddress" in domain);
	const reasons = COUNTS.map(([reason]) => reason);
	const counts = new Map(reasons.map((reason) => [reason, 0]));
	const wrong: string[] = [];
	for (const [text, ...faults] of PARTS.reduce(joined, [[""]])) {
		const made = domain.webAddress(text);
		const found = made.ok ? "accepted" : made.reason;
		const known = [...faults, "accepted"];
		const first = reasons.find((reason) => known.includes(reason));
		if (found !== first) {
			wrong.push(`${text.slice(0, 80)}: ${found} instead of ${first}`);
		}
		counts.set(found, (counts.get(found) ?? 0) + 1);
	}
	deepStrictEqual(wrong.slice(0, 20), []);
	deepStrictEqual([...counts], COUNTS);
});
