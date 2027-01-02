import type { AdvanceSale, Charge, DayNumber } from "@event/domain";
import { amountText } from "./amount-text.ts";
import { dayParts, withoutWeekday } from "./day-text.ts";

function saleText({ lastDay }: AdvanceSale, today: DayNumber): string {
	return lastDay === undefined
		? "（販売終了日の記載なし）"
		: `（${withoutWeekday(dayParts(lastDay, today))}まで）`;
}

export function chargeText(charge: Charge, today: DayNumber): string {
	const { label, amount, advance } = charge;
	const price = amount === undefined ? undefined : amountText(amount);
	const stated = [label, price].filter((each) => each !== undefined);
	const sale = advance === undefined ? "" : saleText(advance, today);
	return `${stated.join(" ")}${sale}`;
}
