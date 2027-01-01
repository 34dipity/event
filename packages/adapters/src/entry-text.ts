import type { DayEntry, DayNumber, RunEntry, Scheduled } from "@event/domain";
import { dayParts, dayText, withoutWeekday } from "./day-text.ts";
import { hoursText } from "./hours-text.ts";

export function dayEntryText(entry: DayEntry<Scheduled>): string {
	const { day, rank, end, lastDay } = entry;
	if (lastDay !== undefined) {
		return `〜${dayText(lastDay, day)}`;
	}
	const start = typeof rank === "number" ? rank : undefined;
	return hoursText({ start, end, lastEntry: undefined });
}

export function runEntryText(
	entry: RunEntry<Scheduled>,
	today: DayNumber,
): string {
	const { firstDay, lastDay } = entry;
	if (firstDay <= today) {
		return `${dayText(lastDay, today)}まで`;
	}
	const first = withoutWeekday(dayParts(firstDay, today));
	return `${first}〜${withoutWeekday(dayParts(lastDay, firstDay))}`;
}
