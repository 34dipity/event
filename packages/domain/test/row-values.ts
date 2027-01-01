import * as domain from "../src/index.ts";
import { areaOf, lineOf } from "./checked-values.ts";
import { areaTableOf, plainEvent, recordOf } from "./event-values.ts";
import { accepted } from "./schedule-values.ts";

export function rowWith(
	facts: Partial<domain.EventFields>,
	table = areaTableOf(),
): domain.Row {
	const name = lineOf("ソラまつり");
	const record = recordOf({ ...plainEvent(), name, ...facts });
	return accepted(domain.rowOf(record, table));
}

export function visitIn(
	area: string,
	facts: Partial<domain.VenueFields> = {},
	mode: "onsite" | "mixed" = "onsite",
): domain.Attendance {
	const plain = { space: undefined, address: undefined, aliases: [] };
	const fields = { name: lineOf("ソラホール"), ...plain, area: areaOf(area) };
	return { mode, venue: accepted(domain.venue({ ...fields, ...facts })) };
}

export function finds(row: domain.Row, query: string): boolean {
	const { text } = domain.searchable(row);
	return domain.findsEvery(text, domain.keywords(query));
}

export function wanting(
	conditions: Partial<domain.Conditions>,
): domain.Conditions {
	const none = { words: [], categories: [], modes: [], isFree: false };
	return { ...none, ...conditions };
}
