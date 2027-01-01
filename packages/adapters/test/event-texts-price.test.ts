import { ok, strictEqual } from "node:assert/strict";
import { test } from "node:test";
import { type Charge, charge, type PriceSummary, yen } from "@event/domain";
import * as adapters from "../src/index.ts";
import { keysOf, known, on, text } from "./event-texts-values.ts";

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
	const amount = known(yen(1400));
	const lowest = { kind: "amountAndOthers", amount } as const;
	strictEqual(adapters.priceSummaryText(lowest), "1,400円ほか");
});

function chargeOf(
	label: string | undefined,
	amount: number | undefined,
	lastDay?: string,
): Charge {
	return known(
		charge({
			label: label === undefined ? undefined : text(label),
			amount: amount === undefined ? undefined : known(yen(amount)),
			advance: lastDay === undefined ? undefined : { lastDay: on(lastDay) },
		}),
	);
}

test("chargeText joins the label and the amount that a page states", () => {
	ok("chargeText" in adapters);
	const charges: [Charge, string][] = [
		[chargeOf("一般", 1400), "一般 1,400円"],
		[chargeOf("中学生以下", 0), "中学生以下 無料"],
		[chargeOf(undefined, 1500), "1,500円"],
		[chargeOf(undefined, 0), "無料"],
		[chargeOf("庭園の入園料", undefined), "庭園の入園料"],
	];
	for (const [held, shown] of charges) {
		strictEqual(adapters.chargeText(held, on("2027-01-02")), shown);
	}
});

test("chargeText names the last day of an advance charge", () => {
	ok("chargeText" in adapters);
	const sale = chargeOf("前売", 1200, "2027-01-07");
	const sales: [today: string, text: string][] = [
		["2027-01-02", "前売 1,200円（1月7日まで）"],
		["2026-12-31", "前売 1,200円（2027年1月7日まで）"],
	];
	for (const [today, shown] of sales) {
		strictEqual(adapters.chargeText(sale, on(today)), shown);
	}
	const label = text("前売");
	const advance = { lastDay: undefined };
	const open = known(charge({ label, amount: undefined, advance }));
	const shown = "前売（販売終了日の記載なし）";
	strictEqual(adapters.chargeText(open, on("2027-01-02")), shown);
});
