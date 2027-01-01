import type { EventId } from "./identifier.ts";
import type { Schedule } from "./schedule.ts";

export interface Scheduled {
	readonly id: EventId;
	readonly schedule: Schedule;
}

export function eventCount(
	entries: readonly { readonly event: Scheduled }[],
): number {
	return new Set(entries.map(({ event }) => event.id)).size;
}
