import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";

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

test("permittedUses gives every use under a licence", () => {
	ok("permittedUses" in domain);
	const terms = domain.webAddress("https://data.example/terms");
	ok(terms.ok);
	const name = lineOf("CC BY 4.0");
	const licence = { kind: "licence", name, terms: terms.value } as const;
	deepStrictEqual(domain.permittedUses(licence), USES);
});

test("permittedUses gives a permission the uses that it names", () => {
	ok("permittedUses" in domain);
	const held = domain.permission(["sitePreview", "feeds"]);
	ok(held.ok);
	deepStrictEqual(domain.permittedUses(held.value), ["feeds", "sitePreview"]);
});

test("permittedUses gives a search preview the list and the event page alone", () => {
	ok("permittedUses" in domain);
	const uses = domain.permittedUses({ kind: "searchPreview" });
	deepStrictEqual(uses, ["list", "eventPage"]);
});
