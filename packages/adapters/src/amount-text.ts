import type { Yen } from "@event/domain";

export function amountText(amount: Yen): string {
	const digits = `${amount}`.replace(/\B(?=(?:\d{3})+$)/g, ",");
	return amount === 0 ? "無料" : `${digits}円`;
}
