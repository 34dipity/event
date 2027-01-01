import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import type { Line } from "./text.ts";
import type { Yen } from "./yen.ts";

export interface AdvanceSale {
	readonly lastDay: DayNumber | undefined;
}

export interface ChargeFields {
	readonly label: Line | undefined;
	readonly amount: Yen | undefined;
	readonly advance: AdvanceSale | undefined;
}

export type Charge = Brand<ChargeFields, "Charge">;

export function charge(fields: ChargeFields): Charge | undefined {
	const { label, amount } = fields;
	if (label === undefined && amount === undefined) {
		return undefined;
	}
	const advance = fields.advance && { lastDay: fields.advance.lastDay };
	return assume({ label, amount, advance });
}
