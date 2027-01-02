import * as domain from "@event/domain";
import { sampleAreas, sampleEvents } from "@event/samples";
import * as application from "../src/index.ts";
import { accepted, known } from "./checked.ts";

export function eventOf(
	name: string,
	schedule: domain.Schedule,
): domain.EventRecord {
	const sample: domain.EventFields = known(sampleEvents()[0]);
	const fields: domain.EventFields = {
		...sample,
		id: known(domain.eventId(name.padStart(12, "0"))),
		schedule,
		attendance: { mode: "online" },
		booking: undefined,
	};
	return accepted(domain.eventRecord(fields));
}

export function nameOf({ id }: Pick<domain.Row, "id">): string {
	return id.replace(/^0+/, "");
}

export function contentOf(
	records: readonly domain.EventRecord[],
): application.EditionContent {
	const nineOnNewYearsDay = known(domain.instant(1_798_761_600_000));
	return accepted(
		application.editionContent(records, sampleAreas(), nineOnNewYearsDay),
	);
}

export function editionOf(
	content: application.EditionContent,
): application.Edition {
	const rows = new Map(content.months.map((each) => [each.first, each.rows]));
	const events = new Map(
		content.documents.map((document): [string, application.PublishedEvent] => [
			document.record.id,
			{ kind: "document", document },
		]),
	);
	return {
		publishedAt: content.publishedAt,
		months: content.months.map(({ first }) => first),
		areas: content.areas,
		rows: async (month) => ({ ok: true, value: known(rows.get(month)) }),
		event: async (id) => ({
			ok: true,
			value: events.get(id) ?? { kind: "unknown" },
		}),
	};
}
