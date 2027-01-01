import { ok } from "node:assert/strict";
import { type EditionContent, editionContent } from "@event/application";
import {
	type EventFields,
	type EventRecord,
	eventId,
	eventRecord,
	instant,
	type Result,
} from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";

export function known<Value>(value: Value | undefined): Value {
	ok(value !== undefined);
	return value;
}

export function accepted<Value>(made: Result<Value, unknown>): Value {
	ok(made.ok);
	return made.value;
}

export function contentOf(records: readonly EventRecord[]): EditionContent {
	const nineOnNewYearsDay = known(instant(1_798_761_600_000));
	return accepted(editionContent(records, sampleAreas(), nineOnNewYearsDay));
}

export function copiesOfOneEvent(count: number): EventRecord[] {
	const market = sampleEvents().find(({ id }) => id === "9c0r7mxe2gva");
	const fields: EventFields = known(market);
	return Array.from({ length: count }, (_, place) => {
		const id = known(eventId(String(place).padStart(12, "0")));
		return accepted(eventRecord({ ...fields, id }));
	});
}
