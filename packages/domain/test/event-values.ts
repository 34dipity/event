import * as domain from "../src/index.ts";
import { addressOf, lineOf, sourceOf } from "./checked-values.ts";
import { accepted, day, held, known } from "./schedule-values.ts";

export function readingOf(text: string): domain.Reading {
	return known(domain.reading(text));
}

export function bookingOn(
	rule: "required" | "offered",
	days: readonly number[],
): domain.Booking {
	const listed = { kind: "listed", listed: days.map(day) } as const;
	const note = lineOf("抽選");
	return accepted(domain.booking({ rule, days: listed, note }));
}

export function plainEvent(): domain.EventFields {
	return {
		id: known(domain.eventId("0123456789ab")),
		name: lineOf("星の市"),
		aliases: [],
		readings: [],
		categories: accepted(domain.categories(["festival"])),
		schedule: accepted(domain.dated([held(10)])),
		booking: undefined,
		organizers: [],
		officialPage: addressOf("https://hoshimi.example/market"),
		sources: accepted(domain.sources([sourceOf("files", "market")])),
	};
}
