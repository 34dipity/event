import type { DayEntry, Scheduled } from "@event/domain";
import { dayText } from "./day-text.ts";
import { hoursText } from "./hours-text.ts";

export function dayEntryText(entry: DayEntry<Scheduled>): string {
	const { day, rank, end, lastDay } = entry;
	if (lastDay !== undefined) {
		return `〜${dayText(lastDay, day)}`;
	}
	const start = typeof rank === "number" ? rank : undefined;
	return hoursText({ start, end, lastEntry: undefined });
}
