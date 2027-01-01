import { assume, type Brand } from "./brand.ts";
import type { Charge } from "./charge.ts";
import { accept, type Result, refuse } from "./result.ts";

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
