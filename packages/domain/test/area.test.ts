import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { areaOf } from "./checked-values.ts";

test("area accepts the code of a prefecture or of a municipality", () => {
	ok("area" in domain);
	const prefectures = ["01", "09", "10", "19", "20", "39", "40", "47"];
	const municipalities = ["01100", "09999", "10101", "30909", "47990"];
	for (const text of [...prefectures, ...municipalities]) {
		strictEqual(domain.area(text), text);
	}
});

test("area refuses a text that is no code of two or five digits", () => {
	ok("area" in domain);
	const prefectures = ["00", "48", "49", "50", "99", "0", "1", "47\n", " 47"];
	const municipalities = ["13000", "13099", "00101", "48101", "13101\n"];
	const lengths = ["", "131", "1310", "131016", "1310113", "13101102"];
	const signs = ["１３", "1３", "東京", "+1", "1.", "-1101", "13 01", "1310a"];
	const all = [...prefectures, ...municipalities, ...lengths, ...signs];
	for (const text of all) {
		strictEqual(domain.area(text), undefined, text);
	}
});

test("contains finds an area in itself, in its prefecture, and in its city", () => {
	ok("contains" in domain);
	const ward = areaOf("14103");
	const city = areaOf("14100");
	const cityOf = new Map([[ward, city]]);
	const held: [string, string][] = [
		["14", "14"],
		["14", "14100"],
		["14", "14103"],
		["14100", "14100"],
		["14100", "14103"],
		["14103", "14103"],
	];
	for (const [outer, inner] of held) {
		const found = domain.contains(areaOf(outer), areaOf(inner), cityOf);
		strictEqual(found, true, `${outer} holds ${inner}`);
	}
	const apart: [string, string][] = [
		["13", "14"],
		["13", "14103"],
		["10", "14100"],
		["03", "14103"],
		["14103", "14"],
		["14100", "14"],
		["14103", "14100"],
		["14100", "14104"],
		["14104", "14103"],
	];
	for (const [outer, inner] of apart) {
		const found = domain.contains(areaOf(outer), areaOf(inner), cityOf);
		strictEqual(found, false, `${outer} holds ${inner}`);
	}
	strictEqual(domain.contains(city, ward, new Map()), false);
});
