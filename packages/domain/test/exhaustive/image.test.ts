import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../../src/index.ts";

const ORDER = "list eventPage feeds structuredData dataset sitePreview";

const USES = [
	"dataset",
	"eventPage",
	"feeds",
	"list",
	"sitePreview",
	"structuredData",
] as const;

function everyList(): (readonly domain.ImageUse[])[] {
	const lists: (readonly domain.ImageUse[])[] = [[]];
	for (const list of lists) {
		if (list.length < 4) {
			lists.push(...USES.map((use) => [...list, use]));
		}
	}
	return lists;
}

function held(uses: readonly domain.ImageUse[]): unknown {
	if (uses.length === 0) {
		return "no-use";
	}
	const ordered = uses.toSorted(
		(left, right) => ORDER.indexOf(left) - ORDER.indexOf(right),
	);
	return ordered.some((use, place) => use === ordered[place + 1])
		? "use-repeated"
		: ordered;
}

test("permittedUses returns what every permission of up to four uses names", () => {
	ok("permittedUses" in domain);
	let accepted = 0;
	for (const uses of everyList()) {
		const made = domain.permission(uses);
		const found = made.ok ? domain.permittedUses(made.value) : made.reason;
		deepStrictEqual(found, held(uses));
		accepted += made.ok ? 1 : 0;
	}
	strictEqual(accepted, 6 + 6 * 5 + 6 * 5 * 4 + 6 * 5 * 4 * 3);
});
