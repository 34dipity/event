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

test("areaTable refuses a code that two entries share", () => {
	ok("areaTable" in domain);
	const renamed = namedAreaOf("45", "月見県");
	const refused = { ok: false, reason: "area-repeated" };
	for (const list of [
		[STARS, STARS],
		[STARS, LEAVES, renamed],
		[renamed, SHORE, STARS],
	]) {
		deepStrictEqual(domain.areaTable(list), refused);
	}
});

test("areaTable refuses a municipality without its prefecture", () => {
	ok("areaTable" in domain);
	const refused = { ok: false, reason: "prefecture-missing" };
	for (const list of [[LEAVES], [SHORE, LEAVES]]) {
		deepStrictEqual(domain.areaTable(list), refused);
	}
});
