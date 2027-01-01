import type { DayRange, Spanned } from "@event/domain";

export function periodOf({ firstDay, lastDay }: Spanned): DayRange {
	return { first: firstDay, last: lastDay };
}
