import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import type { Result } from "@event/domain";
import * as application from "../src/index.ts";
import { contentOf, editionOf } from "./editions.ts";

function catalogOf(
	answer: Result<application.Edition, application.CatalogFailure>,
): application.Catalog {
	return { edition: async () => answer };
}

test("showEvent knows no event of an empty edition and reports a failure", async () => {
	ok("showEvent" in application);
	const empty = catalogOf({ ok: true, value: editionOf(contentOf([])) });
	deepStrictEqual(await application.showEvent(empty), {
		ok: true,
		value: { kind: "unknown" },
	});
	const reason: application.CatalogFailure = {
		kind: "unreachable",
		file: "current.json",
		cause: undefined,
	};
	const silent = catalogOf({ ok: false, reason });
	deepStrictEqual(await application.showEvent(silent), { ok: false, reason });
});
