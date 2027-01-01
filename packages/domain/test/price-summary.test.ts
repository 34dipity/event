import { deepStrictEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	array,
	assert,
	constantFrom,
	integer,
	nat,
	oneof,
	property,
	tuple,
} from "fast-check";
import * as domain from "../src/index.ts";
import { chargeOf, dayFrom } from "./checked-values.ts";

const FIRST_DAY = 20_850;

function ordinary(amounts: readonly (number | undefined)[]): domain.Charge[] {
	return amounts.map((amount) => chargeOf("一般", amount));
}

function shown(fields: domain.PriceFields, today = FIRST_DAY): string {
	const made = domain.price(fields);
	ok(made.ok);
	const days = [dayFrom(today), dayFrom(FIRST_DAY)] as const;
	return Object.values(domain.priceSummary(made.value, ...days)).join(" ");
}

test("priceSummary shows a price without an amount as its kind", () => {
	ok("priceSummary" in domain);
	const day = dayFrom(FIRST_DAY);
	const unstated = domain.priceSummary(undefined, day, day);
	deepStrictEqual(unstated, { kind: "notStated" });
	deepStrictEqual(shown({ kind: "free" }), "free");
	for (const amounts of [[], [undefined], [0, undefined]]) {
		const charges = ordinary(amounts);
		deepStrictEqual(shown({ kind: "paid", charges }), "paid");
	}
	for (const kind of ["conditional", "order"] as const) {
		const charges = ordinary([1500, 800]);
		deepStrictEqual(shown({ kind, charges }), kind);
	}
});

test("priceSummary shows the first amount above zero and names another one", () => {
	ok("priceSummary" in domain);
	const rows: [(number | undefined)[], string][] = [
		[[1], "amount 1"],
		[[undefined, 0, 1500, 0, undefined, 1500], "amount 1500"],
		[[1500, 800], "amountAndOthers 1500"],
		[[0, 800, 1500], "amountAndOthers 800"],
		[[1500, 1500, 800, 1500], "amountAndOthers 1500"],
	];
	for (const [amounts, row] of rows) {
		const charges = ordinary(amounts);
		deepStrictEqual(shown({ kind: "paid", charges }), row);
	}
});

test("priceSummary counts an advance charge up to its last day of sale", () => {
	ok("priceSummary" in domain);
	const adult = chargeOf("一般", 1500);
	const early = chargeOf("早割", 1200, { lastDay: dayFrom(FIRST_DAY - 10) });
	const ahead = chargeOf("前売", 1300, { lastDay: undefined });
	const late = chargeOf("前売", 1400, { lastDay: dayFrom(FIRST_DAY + 3) });
	const rows: [domain.Charge[], number, string][] = [
		[[early], -10, "amount 1200"],
		[[early], -9, "paid"],
		[[adult, early], -10, "amountAndOthers 1500"],
		[[adult, early], -9, "amount 1500"],
		[[ahead, adult], -1, "amountAndOthers 1300"],
		[[ahead, adult], 0, "amount 1500"],
		[[late], 3, "amount 1400"],
		[[late], 4, "paid"],
	];
	for (const [charges, day, row] of rows) {
		deepStrictEqual(shown({ kind: "paid", charges }, FIRST_DAY + day), row);
	}
});

test("priceSummary skips each charge without a price today", async () => {
	ok("priceSummary" in domain);
	const silent = constantFrom(
		chargeOf("庭園の入園料", undefined),
		chargeOf("付き添い", 0),
		chargeOf("早割", 1200, { lastDay: dayFrom(FIRST_DAY - 1) }),
		chargeOf("前売", 1300, { lastDay: undefined }),
	);
	const check = (amounts: number[], added: [number, domain.Charge][]): void => {
		const charges = ordinary(amounts);
		for (const [place, each] of added) {
			charges.splice(place, 0, each);
		}
		const kind = new Set(amounts).size > 1 ? "amountAndOthers" : "amount";
		const row = `${kind} ${amounts[0]}`;
		deepStrictEqual(shown({ kind: "paid", charges }), row);
	};
	const amount = oneof(constantFrom(1, 2), integer({ min: 1, max: 9_999_999 }));
	const amounts = array(amount, { minLength: 1 });
	await assert(property(amounts, array(tuple(nat(9), silent)), check));
});
