import type { Spanned } from "@event/domain";
import { daysText } from "./days-text.ts";
import { periodOf } from "./schedule-period.ts";

export function closedDaysText(span: Spanned): string {
	const { closedDays } = span;
	if (closedDays === undefined) {
		return "休みの記載なし";
	}
	return closedDays.length === 0
		? "会期中は休みなし"
		: daysText(closedDays, periodOf(span));
}

export function cancelledDaysText(span: Spanned): string | undefined {
	const { cancelledDays } = span;
	return cancelledDays.length === 0
		? undefined
		: daysText(cancelledDays, periodOf(span));
}
