import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";

const USES = [
	"list",
	"eventPage",
	"feeds",
	"structuredData",
	"dataset",
	"sitePreview",
] as const;

test("permission returns its uses in one order", () => {
	ok("permission" in domain);
	for (const use of USES) {
		const value = { kind: "permission", uses: [use] };
		deepStrictEqual(domain.permission([use]), { ok: true, value });
	}
	const all = domain.permission(USES.toReversed());
	deepStrictEqual(all, { ok: true, value: { kind: "permission", uses: USES } });
});

test("permission refuses a list that is empty or repeats a use", () => {
	ok("permission" in domain);
	const refused: [domain.ImageUse[], string][] = [
		[[], "no-use"],
		[["list", "list"], "use-repeated"],
		[["feeds", "list", "feeds"], "use-repeated"],
		[[...USES, "sitePreview"], "use-repeated"],
	];
	for (const [uses, reason] of refused) {
		deepStrictEqual(domain.permission(uses), { ok: false, reason });
	}
});
