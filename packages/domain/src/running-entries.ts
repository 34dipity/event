import type { DayNumber } from "./calendar.ts";
import type { OpenRange } from "./requested-days.ts";
import { inIdOrder, type Scheduled } from "./scheduled.ts";
import { isRun } from "./spanned.ts";
import type { Status } from "./status.ts";
import {
	closingDay,
	nextDayFrom,
	openingDay,
	takesPlace,
} from "./taking-place.ts";

export interface RunEntry<Event extends Scheduled> {
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly nextDay: DayNumber;
	readonly status: Status;
	readonly event: Event;
}

function entriesOf<Event extends Scheduled>(
	event: Event,
	{ first, last }: OpenRange,
): RunEntry<Event>[] {
	const { schedule } = event;
	if (schedule.kind === "dated" || !isRun(schedule)) {
		return [];
	}
	const { status } = schedule;
	const firstDay = openingDay(schedule);
	const lastDay = closingDay(schedule);
	const nextDay = nextDayFrom(schedule, first);
	const isUnderWay =
		takesPlace(status) &&
		firstDay < first &&
		nextDay <= Math.min(lastDay, last ?? lastDay);
	return isUnderWay ? [{ firstDay, lastDay, nextDay, status, event }] : [];
}

function inClosingOrder(
	left: RunEntry<Scheduled>,
	right: RunEntry<Scheduled>,
): number {
	return left.lastDay - right.lastDay || inIdOrder(left.event, right.event);
}

export function runningEntries<Event extends Scheduled>(
	events: readonly Event[],
	range: OpenRange,
): readonly RunEntry<Event>[] {
	return events
		.flatMap((event) => entriesOf(event, range))
		.sort(inClosingOrder);
}
