import type { PriceSummary, Yen } from "@event/domain";
import { amountText } from "./amount-text.ts";

type AmountKind = Extract<PriceSummary, { amount: Yen }>["kind"];

const WITHOUT_AMOUNT: Readonly<
	Record<Exclude<PriceSummary["kind"], AmountKind>, string>
> = {
	free: "無料",
	paid: "有料",
	conditional: "条件により有料",
	order: "注文が必要",
	notStated: "料金の記載なし",
};

const AFTER_AMOUNT: Readonly<Record<AmountKind, string>> = {
	amount: "",
	amountAndOthers: "ほか",
};

export function priceSummaryText(summary: PriceSummary): string {
	return "amount" in summary
		? `${amountText(summary.amount)}${AFTER_AMOUNT[summary.kind]}`
		: WITHOUT_AMOUNT[summary.kind];
}
