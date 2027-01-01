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

test("areaTable refuses a ward without the city of its name", () => {
	ok("areaTable" in domain);
	const ward = namedAreaOf("45102", "星見市南区");
	const other = namedAreaOf("45130", "月見市");
	const town = namedAreaOf("45301", "星見町");
	const far = namedAreaOf("46100", "星見市");
	const refused = { ok: false, reason: "city-missing" };
	for (const others of [[], [other], [town], [SHORE, far]]) {
		deepStrictEqual(domain.areaTable([STARS, ward, ...others]), refused);
	}
	const city = namedAreaOf("45100", "星見市");
	const special = namedAreaOf("46101", "港区");
	const value = [STARS, city, ward, SHORE, special];
	deepStrictEqual(domain.areaTable(value), { ok: true, value });
});

test("areaPath names the prefecture, the city of a ward, and the area", () => {
	ok("areaPath" in domain);
	const city = namedAreaOf("45100", "星見市");
	const ward = namedAreaOf("45102", "星見市南区");
	const market = namedAreaOf("45302", "青葉市場町");
	const far = namedAreaOf("46100", "星見市");
	const farWard = namedAreaOf("46101", "星見市南区");
	const special = namedAreaOf("46201", "港区");
	const stars = [STARS, city, ward, LEAVES, market];
	const table = domain.areaTable([...stars, SHORE, far, farWard, special]);
	ok(table.ok);
	const paths = [
		[STARS],
		[STARS, city],
		[STARS, city, ward],
		[STARS, market],
		[SHORE, far, farWard],
		[SHORE, special],
	];
	for (const path of paths) {
		const code = path.at(-1)?.area ?? STARS.area;
		deepStrictEqual(domain.areaPath(code, table.value), path);
	}
	const unknown = namedAreaOf("45999", "花町");
	deepStrictEqual(domain.areaPath(unknown.area, table.value), undefined);
});
