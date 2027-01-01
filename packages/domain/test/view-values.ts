import * as domain from "../src/index.ts";
import {
	accepted,
	basic,
	day,
	key,
	known,
	moment,
	period,
	spanned,
} from "./schedule-values.ts";

export function event(
	name: string,
	schedule: domain.Schedule,
): domain.Scheduled {
	return { id: known(domain.eventId(name.padStart(12, "0"))), schedule };
}

export function once(
	on: number,
	parts: Partial<domain.OccurrenceFields> = {},
): domain.Occurrence {
	const name = key(`on-${on}-${parts.start ?? "untimed"}`);
	const previous = parts.status === "rescheduled" ? [moment(5)] : [];
	const fields = { ...basic, key: name, day: day(on), start: undefined };
	return accepted(domain.occurrence({ ...fields, previous, ...parts }));
}

export function listed(...occurrences: domain.Occurrence[]): domain.Dated {
	return accepted(domain.dated(occurrences));
}

export function lasting(
	fields: domain.Span,
	parts: Partial<domain.Span> = {},
): domain.Spanned {
	const previous = parts.status === "rescheduled" ? [period(5)] : [];
	return spanned({ ...fields, previous, ...parts });
}

export function shown(
	entries: readonly domain.DayEntry<domain.Scheduled>[],
): string[] {
	return entries.map(({ day: on, rank, event: { id } }) =>
		[on, rank, id.replace(/^0+/, "")].join(" "),
	);
}
