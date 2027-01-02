import type { DayNumber } from "./calendar.ts";
import type { OpenRange } from "./requested-days.ts";
import { inIdOrder, type Scheduled } from "./scheduled.ts";
import { isRun, type Spanned } from "./spanned.ts";
import {
	closingDay,
	daysOffFrom,
	openingDay,
	takesPlace,
} from "./taking-place.ts";

export interface RunEntry<Event extends Scheduled> {
	readonly firstDay: DayNumber;
	readonly lastDay: DayNumber;
	readonly event: Event;
}

function isUnderWay(run: Spanned, { first, last }: OpenRange): boolean {
	const next = first + daysOffFrom(run, first);
	return (
		takesPlace(run.status) &&
		openingDay(run) < first &&
		next <= Math.min(run.lastDay, last ?? run.lastDay)
	);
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
	const entries = events.flatMap((event) => {
		const { schedule } = event;
		const isListed =
			schedule.kind === "spanned" &&
			isUnderWay(schedule, range) &&
			isRun(schedule);
		return isListed
			? [
					{
						firstDay: openingDay(schedule),
						lastDay: closingDay(schedule),
						event,
					},
				]
			: [];
	});
	return entries.sort(inClosingOrder);
}
