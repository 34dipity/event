import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { namedAreaOf } from "./checked-values.ts";

const STARS = namedAreaOf("45", "星見県");
const LEAVES = namedAreaOf("45201", "青葉市");
const SHORE = namedAreaOf("46", "海辺県");

test("areaTable keeps the named areas in the order of their codes", () => {
	ok("areaTable" in domain);
	const noisy = [LEAVES, SHORE, STARS].map((each) => ({ ...each, rank: 7 }));
	const made = domain.areaTable(noisy);
	deepStrictEqual(made, { ok: true, value: [STARS, LEAVES, SHORE] });
});
