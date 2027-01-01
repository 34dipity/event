import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import * as domain from "../src/index.ts";
import { dayFrom, lineOf, yenOf } from "./checked-values.ts";

test("charge keeps a label, an amount, or both", () => {
	ok("charge" in domain);
	const label = lineOf("大人");
	const amount = yenOf(1500);
	const advance = undefined;
	const accepted = [
		{ label, amount, advance },
		{ label, amount: undefined, advance },
		{ label: undefined, amount, advance },
		{ label: undefined, amount: yenOf(0), advance },
		{ label, amount, advance: { lastDay: dayFrom(20_821) } },
		{ label, amount: undefined, advance: { lastDay: undefined } },
	];
	for (const fields of accepted) {
		deepStrictEqual(domain.charge(fields), fields);
	}
});

test("charge refuses a charge without a label and an amount", () => {
	ok("charge" in domain);
	const blank = { label: undefined, amount: undefined };
	const lastDay = dayFrom(20_821);
	for (const advance of [undefined, { lastDay }, { lastDay: undefined }]) {
		strictEqual(domain.charge({ ...blank, advance }), undefined);
	}
});

test("charge copies its known fields and its sale in advance", () => {
	ok("charge" in domain);
	const facts = { label: lineOf("大人"), amount: yenOf(1500) };
	const advance = { lastDay: dayFrom(20_821), place: "窓口" };
	const noisy = { ...facts, advance, currency: "JPY" };
	const made = domain.charge(noisy);
	advance.lastDay = dayFrom(0);
	deepStrictEqual(made, { ...facts, advance: { lastDay: 20_821 } });
});
