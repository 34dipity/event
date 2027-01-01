import type { Attendance } from "./attendance.ts";
import type { Booking } from "./booking.ts";
import { assume, type Brand } from "./brand.ts";
import type { DayNumber } from "./calendar.ts";
import type { Categories } from "./category.ts";
import type { Description } from "./description.ts";
import type { EventId, SeriesKey } from "./identifier.ts";
import type { ImageBasis, ImageReference } from "./image.ts";
import { names } from "./names.ts";
import type { Price } from "./price.ts";
import type { Reading } from "./reading.ts";
import { accept, type Result, refuse } from "./result.ts";
import { meets, type Schedule } from "./schedule.ts";
import type { Sources } from "./source.ts";
import type { Status } from "./status.ts";
import type { Line } from "./text.ts";
import type { WebAddress } from "./web-address.ts";

export interface EventFields {
	readonly id: EventId;
	readonly name: Line;
	readonly aliases: readonly Line[];
	readonly readings: readonly Reading[];
	readonly categories: Categories;
	readonly schedule: Schedule;
	readonly hoursNote: Line | undefined;
	readonly attendance: Attendance;
	readonly price: Price | undefined;
	readonly booking: Booking | undefined;
	readonly organizers: readonly Line[];
	readonly officialPage: WebAddress;
	readonly description: Description | undefined;
	readonly image: ImageReference | undefined;
	readonly series: SeriesKey | undefined;
	readonly sources: Sources;
}

export type EventRecord = Brand<EventFields, "EventRecord">;

export type EventRefusal =
	| "alias-repeated"
	| "alias-equals-name"
	| "reading-repeated"
	| "organizer-repeated"
	| "booking-day-outside-schedule"
	| "moved-online-without-online-mode"
	| "licensed-text-without-licence";

function nameRefusal(fields: EventFields): EventRefusal | undefined {
	const { name, aliases, readings, organizers } = fields;
	if (names(aliases) === undefined) {
		return "alias-repeated";
	}
	if (aliases.includes(name)) {
		return "alias-equals-name";
	}
	if (names(readings) === undefined) {
		return "reading-repeated";
	}
	return names(organizers) === undefined ? "organizer-repeated" : undefined;
}

function listedDays(booking: Booking | undefined): readonly DayNumber[] {
	return booking !== undefined &&
		"days" in booking &&
		booking.days.kind === "listed"
		? booking.days.listed
		: [];
}

function statusesOf(schedule: Schedule): readonly Status[] {
	return schedule.kind === "dated"
		? schedule.occurrences.map(({ status }) => status)
		: [schedule.status];
}

function contradiction(fields: EventFields): EventRefusal | undefined {
	const { schedule, attendance, booking, description, sources } = fields;
	const isOpen = (day: DayNumber): boolean =>
		meets(schedule, { first: day, last: day });
	if (!listedDays(booking).every(isOpen)) {
		return "booking-day-outside-schedule";
	}
	const moved = statusesOf(schedule).includes("movedOnline");
	if (moved && attendance.mode === "onsite") {
		return "moved-online-without-online-mode";
	}
	const licensed = sources.some(({ basis }) => basis.kind === "licence");
	return description?.origin === "licensed" && !licensed
		? "licensed-text-without-licence"
		: undefined;
}

function copiedAttendance(attendance: Attendance): Attendance {
	return attendance.mode === "online"
		? { mode: attendance.mode }
		: { mode: attendance.mode, venue: attendance.venue };
}

function copiedDescription({ origin, text }: Description): Description {
	return { origin, text };
}

function copiedBasis(basis: ImageBasis): ImageBasis {
	if (basis.kind === "permission") {
		return basis;
	}
	return basis.kind === "licence"
		? { kind: basis.kind, name: basis.name, terms: basis.terms }
		: { kind: basis.kind };
}

function copiedImage(image: ImageReference): ImageReference {
	const { address, credit } = image;
	return { address, credit, basis: copiedBasis(image.basis) };
}

function kept(fields: EventFields): EventRecord {
	const { id, name, categories, schedule, hoursNote, price, booking } = fields;
	const { officialPage, description, image, series, sources } = fields;
	return assume({
		id,
		name,
		aliases: [...fields.aliases],
		readings: [...fields.readings],
		categories,
		schedule,
		hoursNote,
		attendance: copiedAttendance(fields.attendance),
		price,
		booking,
		organizers: [...fields.organizers],
		officialPage,
		description: description && copiedDescription(description),
		image: image && copiedImage(image),
		series,
		sources,
	});
}

export function eventRecord(
	fields: EventFields,
): Result<EventRecord, EventRefusal> {
	const refusal = nameRefusal(fields) ?? contradiction(fields);
	return refusal === undefined ? accept(kept(fields)) : refuse(refusal);
}
