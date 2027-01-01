import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { type PriceSummary, yen } from "@event/domain";
import * as adapters from "../src/index.ts";
import { keysOf, known } from "./event-texts-values.ts";

test("priceSummaryText names a price without an amount by its kind", () => {
	ok("priceSummaryText" in adapters);
	type AmountKind = "amount" | "amountAndOthers";
	const texts: Record<Exclude<PriceSummary["kind"], AmountKind>, string> = {
		free: "無料",
		paid: "有料",
		conditional: "条件により有料",
		order: "注文が必要",
		notStated: "料金の記載なし",
	};
	for (const kind of keysOf(texts)) {
		strictEqual(adapters.priceSummaryText({ kind }), texts[kind]);
	}
});

test("priceSummaryText puts a comma before every three digits of an amount", () => {
	ok("priceSummaryText" in adapters);
	const amounts: [value: number, text: string][] = [
		[0, "無料"],
		[1, "1円"],
		[999, "999円"],
		[1000, "1,000円"],
		[1500, "1,500円"],
		[21_180, "21,180円"],
		[99_999, "99,999円"],
		[100_000, "100,000円"],
		[999_999, "999,999円"],
		[1_234_567, "1,234,567円"],
	];
	for (const [value, shown] of amounts) {
		const amount = known(yen(value));
		const alone = { kind: "amount", amount } as const;
		strictEqual(adapters.priceSummaryText(alone), shown);
		const others = { kind: "amountAndOthers", amount } as const;
		strictEqual(adapters.priceSummaryText(others), `${shown}ほか`);
	}
});
