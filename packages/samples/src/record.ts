import {
	type Dated,
	type DayNumber,
	dated,
	type EventFields,
	type EventRecord,
	eventId,
	eventRecord,
	instant,
	type Occurrence,
	type OccurrenceFields,
	occurrence,
	occurrenceKey,
	type Source,
	type Span,
	type Spanned,
	sourceId,
	sources,
	spanning,
	webAddress,
} from "@event/domain";
import { accepted, known } from "./checked.ts";
import { text } from "./facts.ts";

export function session(
	day: DayNumber,
	stated: Partial<OccurrenceFields>,
): Occurrence {
	const fields: OccurrenceFields = {
		key: known(occurrenceKey(`day-${day}`)),
		day,
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		status: "scheduled",
		previous: [],
		...stated,
	};
	return accepted(occurrence(fields));
}

export function sessions(...list: readonly Occurrence[]): Dated {
	return accepted(dated(list));
}

export function period(
	firstDay: DayNumber,
	lastDay: DayNumber,
	stated: Partial<Span>,
): Spanned {
	const fields: Span = {
		firstDay,
		lastDay,
		closedDays: undefined,
		start: undefined,
		end: undefined,
		lastEntry: undefined,
		specialHours: [],
		cancelledDays: [],
		status: "scheduled",
		previous: [],
		...stated,
	};
	return accepted(spanning(fields));
}

const NINE_ON_NEW_YEARS_DAY = 1_798_761_600_000;

type Stated = "name" | "categories" | "schedule" | "attendance" | "organizers";

export function record(
	id: string,
	stated: Pick<EventFields, Stated> & Partial<EventFields>,
): EventRecord {
	const officialPage = accepted(webAddress(`https://${id}.example/`));
	const source: Source = {
		id: known(sourceId("official-pages")),
		key: text(id),
		address: officialPage,
		basis: { kind: "facts" },
		attribution: text("公式ページ"),
		processed: true,
		checkedAt: known(instant(NINE_ON_NEW_YEARS_DAY)),
	};
	const fields: EventFields = {
		id: known(eventId(id)),
		aliases: [],
		readings: [],
		hoursNote: undefined,
		price: undefined,
		booking: undefined,
		officialPage,
		description: undefined,
		image: undefined,
		series: undefined,
		sources: accepted(sources([source])),
		...stated,
	};
	return accepted(eventRecord(fields));
}
