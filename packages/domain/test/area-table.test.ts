import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { namedAreaOf } from "./checked-values.ts";

interface Country {
	readonly stars: domain.NamedArea;
	readonly city: domain.NamedArea;
	readonly ward: domain.NamedArea;
	readonly leaves: domain.NamedArea;
	readonly shore: domain.NamedArea;
	readonly farCity: domain.NamedArea;
	readonly farWard: domain.NamedArea;
	readonly special: domain.NamedArea;
}

function country(): Country {
	return {
		stars: namedAreaOf("45", "星見県"),
		city: namedAreaOf("45100", "星見市"),
		ward: namedAreaOf("45102", "星見市南区"),
		leaves: namedAreaOf("45201", "青葉市"),
		shore: namedAreaOf("46", "海辺県"),
		farCity: namedAreaOf("46100", "星見市"),
		farWard: namedAreaOf("46101", "星見市南区"),
		special: namedAreaOf("46201", "港区"),
	};
}

test("areaTable keeps the named areas in the order of their codes", () => {
	ok("areaTable" in domain);
	const { stars, leaves, shore } = country();
	const noisy = [leaves, shore, stars].map((each) => ({ ...each, rank: 7 }));
	const made = domain.areaTable(noisy);
	deepStrictEqual(made, { ok: true, value: [stars, leaves, shore] });
});

test("areaTable refuses a code that two entries share", () => {
	ok("areaTable" in domain);
	const { stars, leaves, shore } = country();
	const renamed = namedAreaOf("45", "月見県");
	const refused = { ok: false, reason: "area-repeated" };
	for (const list of [
		[stars, stars],
		[stars, leaves, renamed],
		[renamed, shore, stars],
	]) {
		deepStrictEqual(domain.areaTable(list), refused);
	}
});

test("areaTable refuses a municipality without its prefecture", () => {
	ok("areaTable" in domain);
	const { leaves, shore } = country();
	const refused = { ok: false, reason: "prefecture-missing" };
	for (const list of [[leaves], [shore, leaves]]) {
		deepStrictEqual(domain.areaTable(list), refused);
	}
});

test("areaTable refuses a ward without the city of its name", () => {
	ok("areaTable" in domain);
	const { stars, city, ward, shore, farCity, special } = country();
	const other = namedAreaOf("45130", "月見市");
	const town = namedAreaOf("45301", "星見町");
	const refused = { ok: false, reason: "city-missing" };
	const wide = namedAreaOf("45103", "星見市青葉区");
	for (const others of [[], [other], [town], [shore, farCity]]) {
		deepStrictEqual(domain.areaTable([stars, ward, ...others]), refused);
		deepStrictEqual(domain.areaTable([stars, wide, ...others]), refused);
	}
	const district = namedAreaOf("45302", "花市東区町");
	const value = [stars, city, ward, wide, district, shore, special];
	deepStrictEqual(domain.areaTable(value), { ok: true, value });
});

test("areaPath names the prefecture, the city of a ward, and the area", () => {
	ok("areaPath" in domain);
	const { stars, city, ward, leaves, ...far } = country();
	const { shore, farCity, farWard, special } = far;
	const market = namedAreaOf("45302", "青葉市場町");
	const near = [stars, city, ward, leaves, market];
	const table = domain.areaTable([...near, ...Object.values(far)]);
	ok(table.ok);
	const paths = [
		[stars],
		[stars, city],
		[stars, city, ward],
		[stars, market],
		[shore, farCity, farWard],
		[shore, special],
	];
	for (const path of paths) {
		const code = path.at(-1)?.area ?? stars.area;
		deepStrictEqual(domain.areaPath(code, table.value), path);
	}
	const unknown = namedAreaOf("45999", "花町");
	deepStrictEqual(domain.areaPath(unknown.area, table.value), undefined);
});
