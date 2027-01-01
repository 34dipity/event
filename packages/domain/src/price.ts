import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import type { Charge } from "./charge.ts";
import { accept, type Result, refuse } from "./result.ts";
import type { Yen } from "./yen.ts";

interface ChargedFields {
	readonly kind: "paid" | "conditional" | "order";
	readonly charges: readonly Charge[];
}

export type PriceFields = { readonly kind: "free" } | ChargedFields;

export type Price = Brand<PriceFields, "Price">;

export type PriceRefusal = "no-charge" | "zero-amounts-alone";

function chargesRefusal(fields: ChargedFields): PriceRefusal | undefined {
	if (fields.charges.length === 0) {
		return fields.kind === "conditional" ? "no-charge" : undefined;
	}
	const zero = fields.charges.every(({ amount }) => amount === 0);
	return zero ? "zero-amounts-alone" : undefined;
}

export function price(fields: PriceFields): Result<Price, PriceRefusal> {
	if (fields.kind === "free") {
		return accept(assume<PriceFields, "Price">({ kind: fields.kind }));
	}
	const refusal = chargesRefusal(fields);
	if (refusal !== undefined) {
		return refuse(refusal);
	}
	const { kind, charges } = fields;
	return accept(assume<PriceFields, "Price">({ kind, charges: [...charges] }));
}

export type PriceSummary =
	| { readonly kind: Price["kind"] | "notStated" }
	| { readonly kind: "amount" | "amountAndOthers"; readonly amount: Yen };

function applies(held: Charge, today: DayNumber, firstDay: DayNumber): boolean {
	const { advance } = held;
	return advance === undefined || today <= (advance.lastDay ?? firstDay - 1);
}

function paidAmount({ amount }: Charge): readonly Yen[] {
	return amount === undefined || amount === 0 ? [] : [amount];
}

export function priceSummary(
	held: Price | undefined,
	today: DayNumber,
	firstDay: DayNumber,
): PriceSummary {
	if (held?.kind !== "paid") {
		return { kind: held?.kind ?? "notStated" };
	}
	const [amount, ...others] = held.charges
		.filter((each) => applies(each, today, firstDay))
		.flatMap(paidAmount);
	if (amount === undefined) {
		return { kind: held.kind };
	}
	const differs = others.some((other) => other !== amount);
	return { kind: differs ? "amountAndOthers" : "amount", amount };
}
