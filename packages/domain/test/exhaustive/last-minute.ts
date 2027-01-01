import type * as domain from "../../src/index.ts";

const MINUTES = 24 * 60;

function lastMinuteOf(entry: domain.DayHoursFields): number {
	const { day, start = 0, end, lastEntry = start } = entry;
	const closing = end ?? (lastEntry < MINUTES ? MINUTES : 2 * MINUTES);
	return day * MINUTES + Math.max(lastEntry, closing - 1);
}

export function hasPassed(
	entries: readonly domain.DayHoursFields[],
	status: domain.Status,
	today: number,
): boolean {
	const last = Math.max(...entries.map(lastMinuteOf));
	const waiting = status === "postponed" ? 89 * MINUTES : 0;
	return last + waiting < today * MINUTES;
}
