import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { lineOf } from "./checked-values.ts";
import { rowWith, wanting } from "./row-values.ts";

test("satisfies finds a row that holds every wanted word", () => {
	ok("satisfies" in domain);
	const organizers = [lineOf("月見文化財団")];
	const row = rowWith({ name: lineOf("ソラの市"), organizers });
	const queries: [query: string, fits: boolean][] = [
		["", true],
		["ソラ", true],
		["月見 ソラ", true],
		["花火", false],
		["ソラ 花火", false],
		["花火 ソラ", false],
	];
	for (const [query, fits] of queries) {
		const words = domain.keywords(query);
		const searched = domain.searchable(row);
		strictEqual(domain.satisfies(searched, wanting({ words })), fits);
	}
});
