import type { DayEntry, Scheduled } from "@event/domain";
import { hoursText } from "./hours-text.ts";

export function dayEntryText(entry: DayEntry<Scheduled>): string {
	const { rank, end } = entry;
	const start = typeof rank === "number" ? rank : undefined;
	return hoursText({ start, end, lastEntry: undefined });
}
