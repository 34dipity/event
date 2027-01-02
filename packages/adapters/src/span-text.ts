import type { Hours, Spanned } from "@event/domain";
import { daysText } from "./days-text.ts";
import { hoursText, lastEntryText, timeText } from "./hours-text.ts";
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

function ownHoursText(own: Hours, usual: Hours): string {
	const { start, end } = own;
	return end !== undefined && start === usual.start
		? `${timeText(end)}まで${lastEntryText(own)}`
		: hoursText(own);
}

export function specialHoursTexts(span: Spanned): readonly string[] {
	const { specialHours } = span;
	const texts = specialHours.map((own) => ownHoursText(own, span));
	return [...new Set(texts)].map((hours) => {
		const held = specialHours.filter((_, index) => texts[index] === hours);
		const days = held.map(({ day }) => day);
		return `${daysText(days, periodOf(span))}は${hours}`;
	});
}
